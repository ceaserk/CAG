import type { Metadata } from "next";
import Link from "next/link";
import PasswordForm from "./password-form";

export const metadata: Metadata = {
  title: "Set password | Candidate Assessment Group",
  robots: { index: false, follow: false }
};

export default function SetPasswordPage() {
  return <main className="shell">
    <div style={{ paddingTop: 32 }}>
      <Link href="/" className="brand"><span className="brandmark">C</span><span>CAG<small>CANDIDATE ASSESSMENT GROUP</small></span></Link>
    </div>
    <section className="formbox">
      <div className="eyebrow">Secure administrator setup</div>
      <h1 style={{ fontSize: 30, color: "var(--navy)", margin: "10px 0" }}>Create your password.</h1>
      <p className="muted" style={{ fontSize: 13, lineHeight: 1.7 }}>Choose a strong password to secure your private CAG administrator account.</p>
      <PasswordForm />
      <p className="muted" style={{ fontSize: 11, marginTop: 22 }}>Use at least 12 characters. Never share your password.</p>
    </section>
  </main>;
}
