import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AssessmentRunner from "./assessment-runner";
export const dynamic="force-dynamic";
export default async function CandidateAssessmentPage({params}:{params:Promise<{token:string}>}) {
 const {token}=await params;
 const {data,error}=await (await createClient()).rpc("cag_open_assessment",{p_token:token});
 return <main className="candidate-assessment-page"><header className="candidate-assessment-brand"><Link href="/" className="brand"><span className="brandmark">C</span><span>CAG<small>CANDIDATE ASSESSMENT GROUP</small></span></Link></header><div className="candidate-assessment-wrap">{error||!data?.ok?<section className="candidate-assessment-card"><div className="eyebrow">Candidate assessment</div><h1>Assessment unavailable</h1><p>{data?.message||"This assessment link could not be opened. Please contact Candidate Assessment Group for assistance."}</p></section>:<AssessmentRunner token={token} assessment={data}/>}</div><footer className="candidate-assessment-footer">Candidate Assessment Group · Secure candidate assessment</footer></main>;
}
