import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ApplicationForm } from "./application-form";
export const dynamic = "force-dynamic";
export default async function ApplyPage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params; const supabase=await createClient();
 const {data:job}=await supabase.from("jobs").select("id,title,slug,application_deadline,organizations(name)").eq("slug",slug).eq("status","published").maybeSingle();
 if(!job) notFound();
 const {data:questions}=await supabase.from("screening_questions").select("id,question,question_type,options,is_required").eq("job_id",job.id).order("sort_order");
 const closed=job.application_deadline&&new Date(job.application_deadline+"T23:59:59")<new Date();
 const org=Array.isArray(job.organizations)?job.organizations[0]:job.organizations;
 return <><header className="topbar"><div className="shell navrow"><Link href="/" className="brand"><span className="brandmark">C</span><span>CAG<small>CANDIDATE ASSESSMENT GROUP</small></span></Link><nav className="navlinks"><Link href="/jobs">All opportunities</Link></nav></div></header><main className="shell"><div className="pagehead"><div className="eyebrow">Candidate application</div><h1>Apply for this opportunity.</h1><p className="section-sub">{job.title} · {org?.name||"CAG Hiring Partner"}</p></div>{closed?<div className="notice">This vacancy is no longer accepting applications. <Link href="/jobs">Explore other opportunities.</Link></div>:<ApplicationForm jobId={job.id} jobTitle={job.title} questions={questions||[]}/>}</main><footer className="footer"><div className="shell footer-row"><span>© {new Date().getFullYear()} Candidate Assessment Group.</span><span>Your information is shared with the hiring team for recruitment purposes.</span></div></footer></>;
}