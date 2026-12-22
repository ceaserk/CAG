import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminHome(){
  let supabase;
  try { supabase=await createClient(); } catch { redirect("/admin/login"); }
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/admin/login");
  const {data:profile}=await supabase.from("profiles").select("full_name,role,is_active").eq("id",user.id).maybeSingle();
  if(!profile?.is_active) return <main className="shell"><div className="formbox"><h1>Access not enabled</h1><p>Your account is not yet approved for the CAG recruiter workspace. Please contact the Super Administrator.</p></div></main>;
  const [{count:jobs},{count:live},{count:applications}]=await Promise.all([
    supabase.from("jobs").select("*",{count:"exact",head:true}),
    supabase.from("jobs").select("*",{count:"exact",head:true}).eq("status","published"),
    supabase.from("applications").select("*",{count:"exact",head:true})
  ]);
  return <div className="admin"><aside className="sidebar"><Link href="/" className="brand"><span className="brandmark">C</span><span>CAG<small>RECRUITER WORKSPACE</small></span></Link><div className="side-label">Workspace</div><Link className="side-link active" href="/admin">Overview</Link><Link className="side-link" href="/admin/jobs">Job management</Link><Link className="side-link" href="/admin/applications">Applications</Link><Link className="side-link" href="/admin/assessments">Assessments</Link><div className="side-label">Administration</div>{profile.role==="super_admin"&&<Link className="side-link" href="/admin/analytics">Analytics</Link>}<Link className="side-link" href="/admin/team">Recruiter team</Link><Link className="side-link" href="/admin/settings">Settings</Link><div style={{marginTop:45,fontSize:11,color:"#8998af",padding:"0 10px"}}>{profile.full_name||user.email}<br/>{profile.role==="super_admin"?"Super Administrator":"Recruiter"}</div></aside><main className="admin-main"><div className="admin-top"><div><div className="eyebrow">CAG workspace</div><h1>Good to see you, {profile.full_name?.split(" ")[0]||"there"}.</h1><p className="muted" style={{fontSize:13}}>Here’s a snapshot of your recruitment activity.</p></div><Link className="btn" href="/admin/jobs/new">+ Create a vacancy</Link></div><div className="stats"><div className="stat"><span>Total vacancies</span><strong>{jobs??0}</strong><span>Across all statuses</span></div><div className="stat"><span>Live vacancies</span><strong>{live??0}</strong><span>Accepting applications</span></div><div className="stat"><span>Applications</span><strong>{applications??0}</strong><span>Received to date</span></div><div className="stat"><span>Workspace access</span><strong style={{fontSize:18}}>Active</strong><span>Secure recruiter session</span></div></div><div className="panel"><h2>Getting started</h2><p className="muted" style={{fontSize:13,lineHeight:1.8}}>Create your first vacancy, add screening questions, preview the candidate-facing page and publish when it is ready. Candidate applications will appear in your application pipeline.</p><Link className="btn" href="/admin/jobs/new">Create your first vacancy&nbsp; →</Link></div></main></div>;
}
