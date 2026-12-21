"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { finishSuperAdminSetup } from "./actions";

export default function PasswordForm() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 12) { setError("Use at least 12 characters for your password."); return; }
    if (password !== confirm) { setError("The passwords do not match."); return; }
    setBusy(true);
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Your invitation session is missing or expired. Please request a fresh invitation link.");
      const { error: passwordError } = await supabase.auth.updateUser({ password });
      if (passwordError) throw passwordError;
      await finishSuperAdminSetup();
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete account setup. Please try again.");
    } finally { setBusy(false); }
  }

  return <form onSubmit={submit}>
    <div className="field"><label htmlFor="new-password">Create password</label><input id="new-password" type="password" required minLength={12} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 12 characters" /></div>
    <div className="field"><label htmlFor="confirm-password">Confirm password</label><input id="confirm-password" type="password" required minLength={12} autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Enter it again" /></div>
    {error && <p role="alert" style={{ color: "#b42318", fontSize: 12, lineHeight: 1.6 }}>{error}</p>}
    <button className="btn" type="submit" disabled={busy} style={{ width: "100%" }}>{busy ? "Securing your account…" : "Create password and activate account"}</button>
  </form>;
}
