"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("adrianclark@candidateassessmentgroup.com");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/admin/set-password`
      });
      if (error) throw error;
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send the password setup email.");
    } finally { setBusy(false); }
  }

  return <main className="shell">
    <div style={{ paddingTop: 32 }}><Link href="/" className="brand"><span className="brandmark">C</span><span>CAG<small>CANDIDATE ASSESSMENT GROUP</small></span></Link></div>
    <section className="formbox">
      <div className="eyebrow">Private recruiter workspace</div>
      <h1 style={{fontSize:30,color:"var(--navy)",margin:"10px 0"}}>Create or reset your password.</h1>
      {sent ? <p className="muted" style={{fontSize:13,lineHeight:1.7}}>If the account exists, a secure password link has been sent. Check your inbox and spam folder, then open the newest link to create your password.</p> : <>
        <p className="muted" style={{fontSize:13,lineHeight:1.7}}>Enter your CAG administrator email. We&apos;ll send a secure link to choose a password.</p>
        <form onSubmit={submit}>
          <div className="field"><label htmlFor="email">Work email</label><input id="email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></div>
          {error && <p role="alert" style={{color:"#b42318",fontSize:12}}>{error}</p>}
          <button className="btn" type="submit" disabled={busy} style={{width:"100%"}}>{busy?"Sending secure link…":"Email me a password link"}</button>
        </form>
      </>}
      <p style={{fontSize:12,marginTop:18}}><Link href="/admin/login">Back to sign in</Link></p>
    </section>
  </main>;
}
