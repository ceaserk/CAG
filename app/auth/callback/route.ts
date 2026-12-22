import { NextRequest, NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const code = url.searchParams.get("code");
  const requestedNext = url.searchParams.get("next") || "/admin/set-password";
  const next = requestedNext.startsWith("/") && !requestedNext.startsWith("//")
    ? requestedNext
    : "/admin";

  const supabase = await createClient();

  // Token-hash recovery links do not depend on a browser PKCE verifier cookie.
  if (tokenHash && type === "recovery") {
    const { error } = await supabase.auth.verifyOtp({
      type: "recovery",
      token_hash: tokenHash,
    });
    if (!error) {
      return NextResponse.redirect(new URL(next, url.origin));
    }
    console.error("Supabase recovery token verification failed:", error.message);
    return NextResponse.redirect(new URL("/admin/login?error=auth_callback", url.origin));
  }

  // Keep PKCE support for any existing links and other auth flows.
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(next, url.origin));
    }
    console.error("Supabase auth code exchange failed:", error.message);
  }

  return NextResponse.redirect(new URL("/admin/login?error=auth_callback", url.origin));
}
