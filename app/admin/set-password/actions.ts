"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function finishSuperAdminSetup() {
  const session = await createClient();
  const { data: { user }, error: userError } = await session.auth.getUser();
  if (userError || !user) throw new Error("Your invitation session has expired. Please request a fresh password setup link.");

  const email = (user.email || "").toLowerCase();
  if (email !== "adrianclark@candidateassessmentgroup.com" || !user.email_confirmed_at) {
    throw new Error("This setup link is not authorized for the initial CAG Super Administrator.");
  }

  let admin;
  try { admin = createAdminClient(); }
  catch { throw new Error("Administrator setup is not fully configured yet. The site owner must add the Supabase service-role key to Netlify's encrypted environment variables."); }

  const { data: existingAdmins, error: lookupError } = await admin
    .from("profiles").select("id").eq("role", "super_admin").limit(1);
  if (lookupError) throw new Error("Unable to verify the administrator setup. Please try again later.");
  if (existingAdmins?.length && existingAdmins[0].id !== user.id) {
    throw new Error("An initial Super Administrator is already configured. Please sign in or contact the existing administrator.");
  }

  const { error: metadataError } = await admin.auth.admin.updateUserById(user.id, {
    app_metadata: { ...user.app_metadata, role: "super_admin" }
  });
  if (metadataError) throw new Error("Your password was saved, but administrator permissions could not be assigned. Please contact CAG support.");

  const { error: profileError } = await admin.from("profiles").upsert({
    id: user.id, email, full_name: "Adrian Clark", role: "super_admin", is_active: true
  }, { onConflict: "id" });
  if (profileError) throw new Error("Your password was saved, but your administrator profile could not be created. Please contact CAG support.");

  // Refresh the browser session so the newly assigned trusted app_metadata role
  // is reflected in the user's JWT on the next request.
  const { error: refreshError } = await session.auth.refreshSession();
  if (refreshError) throw new Error("Your administrator profile was created, but your session needs refreshing. Sign in again.");
}
