import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Private access | Candidate Assessment Group",
  robots: { index: false, follow: false }
};

export default function Login() {
  return <main className="shell">
    <div style={{ paddingTop: 32 }}>
      <Link href="/" className="brand"><span className="brandmark">C</span><span>CAG<small>CANDIDATE ASSESSMENT GROUP</small></span></Link>
    </div>
    <section className="formbox">
      <div className="eyebrow">Private recruiter workspace</div>
      <h1 style={{ fontSize: 30, color: "var(--navy)", margin: "10px 0" }}>Welcome back.</h1>
      <p className="muted" style={{ fontSize: 13, lineHeight: 1.7 }}>Sign in to manage vacancies, review applications and coordinate candidate assessments.</p>
      <LoginForm />
      <p className="muted" style={{ fontSize: 11, marginTop: 22 }}>Access is restricted to authorized CAG recruiters.</p>
    </section>
  </main>;
}
