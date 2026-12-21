"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const router=useRouter();
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();setError("");setBusy(true);
    try {
      const supabase=createClient();
      const {error}=await supabase.auth.signInWithPassword({email,password});
      if(error) throw error;
      router.replace("/admin");router.refresh();
    } catch(err) { setError(err instanceof Error?err.message:"Unable to sign in. Please try again."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit}>
    <div className="field"><label htmlFor="email">Work email</label><input id="email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@candidateassessmentgroup.com" autoComplete="username"/></div>
    <div className="field"><label htmlFor="password">Password</label><input id="password" type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password"/></div>
    {error&&<p role="alert" style={{color:"#b42318",fontSize:12}}>{error}</p>}
    <button className="btn" type="submit" disabled={busy} style={{width:"100%"}}>{busy?"Signing in…":"Sign in securely"}</button>
    <p style={{textAlign:"center",fontSize:12,marginTop:14}}><a href="/admin/reset-password" style={{color:"var(--navy)",textDecoration:"underline"}}>Forgot or need to create your password?</a></p>
  </form>;
}
