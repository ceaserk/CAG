"use server";
import { randomBytes, createHash } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {sendCagEmail,escapeEmailHtml,emailShell} from "@/lib/email";
const stages=["application_received","initial_screening","under_review","shortlisted","assessment_invited","interview_invited","final_review","selected","rejected"];

async function activeRecruiter() {
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/admin/login");
 const {data:profile}=await supabase.from("profiles").select("is_active").eq("id",user.id).maybeSingle();
 if(!profile?.is_active) throw new Error("Your recruiter access is not active.");
 return {supabase,user};
}

export async function updateApplicationStage(formData:FormData){
 const {supabase,user}=await activeRecruiter();
 const id=String(formData.get("id")||"");const next=String(formData.get("stage")||"");
 if(!id||!stages.includes(next))throw new Error("Invalid application stage.");
 const {data:current,error:readError}=await supabase.from("applications").select("stage").eq("id",id).single();
 if(readError)throw new Error(readError.message);
 const {error}=await supabase.from("applications").update({stage:next,updated_at:new Date().toISOString()}).eq("id",id);
 if(error)throw new Error(error.message);
 const {error:eventError}=await supabase.from("application_events").insert({application_id:id,actor_id:user.id,from_stage:current.stage,to_stage:next,note:"Stage updated from recruiter workspace."});
 if(eventError)throw new Error(eventError.message);
 revalidatePath("/admin/applications");redirect("/admin/applications");
}

export async function createAssessmentInvite(formData:FormData) {
 const {supabase,user}=await activeRecruiter();
 const applicationId=String(formData.get("application_id")||"");
 const assessmentId=String(formData.get("assessment_id")||"");
 if(!applicationId||!assessmentId) throw new Error("Select an assessment.");
 const {data:application,error:appError}=await supabase.from("applications").select("id,job_id,stage,candidate_name,candidate_email").eq("id",applicationId).single();
 if(appError||!application) throw new Error("Candidate application was not found.");
 const {data:assessment,error:assessmentError}=await supabase.from("assessments").select("id,job_id,is_active,title").eq("id",assessmentId).single();
 if(assessmentError||!assessment||!assessment.is_active||assessment.job_id!==application.job_id) throw new Error("Choose an active assessment linked to this vacancy.");
 const {count,error:questionError}=await supabase.from("assessment_questions").select("id",{count:"exact",head:true}).eq("assessment_id",assessmentId);
 if(questionError) throw new Error(questionError.message);
 if(!count) throw new Error("This assessment has no questions.");
 const token=randomBytes(32).toString("base64url");
 const tokenHash=createHash("sha256").update(token).digest("hex");
 const {error:inviteError}=await supabase.from("assessment_attempts").insert({
   assessment_id:assessmentId,application_id:applicationId,access_token_hash:tokenHash,
   invite_expires_at:new Date(Date.now()+7*24*60*60*1000).toISOString(),status:"invited"
 });
 if(inviteError) throw new Error(inviteError.message);
 if(application.stage!=="assessment_invited") {
   const {error:updateError}=await supabase.from("applications").update({stage:"assessment_invited",updated_at:new Date().toISOString()}).eq("id",applicationId);
   if(updateError) throw new Error(updateError.message);
   const {error:eventError}=await supabase.from("application_events").insert({application_id:applicationId,actor_id:user.id,from_stage:application.stage,to_stage:"assessment_invited",note:"Assessment invitation created."});
   if(eventError) throw new Error(eventError.message);
 }
 const site=(process.env.CAG_SITE_URL||"https://candidateassessmentgroup.com").replace(/\/$/,"");
 const emailSent=await sendCagEmail({
  to:[application.candidate_email],subject:"Your CAG assessment invitation",
  html:emailShell(`<p>Hello ${escapeEmailHtml(application.candidate_name)},</p><h2 style="color:#10213f">You are invited to complete an assessment.</h2><p>As part of your application for <strong>${escapeEmailHtml(assessment.title)}</strong>, please complete the assessment using the secure link below.</p><p><a href="${site}/assessment/${token}" style="display:inline-block;background:#10213f;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none">Start assessment</a></p><p>This private link expires in 7 days. The time limit begins when you open the assessment. Please do not share this link.</p><p>Thank you,<br/>Candidate Assessment Group</p>`)
 });
 revalidatePath("/admin/applications/"+applicationId);
 redirect("/admin/applications/"+applicationId+"?assessmentLink="+encodeURIComponent("/assessment/"+token)+(emailSent?"&assessmentSent=1":""));
}

export async function gradeAssessmentAttempt(formData:FormData) {
 const {supabase,user}=await activeRecruiter();
 const attemptId=String(formData.get("attempt_id")||"");
 const scoreRaw=String(formData.get("score")||"");
 const notes=String(formData.get("grading_notes")||"").trim();
 if(!attemptId||scoreRaw==="") throw new Error("Enter the final assessment score.");
 const score=Number(scoreRaw);
 if(!Number.isFinite(score)||score<0) throw new Error("Enter a valid non-negative score.");
 const {data:attempt,error:attemptError}=await supabase.from("assessment_attempts").select("id,assessment_id,application_id,status").eq("id",attemptId).single();
 if(attemptError||!attempt) throw new Error("Assessment attempt was not found.");
 if(!["submitted","graded"].includes(attempt.status)) throw new Error("Only submitted assessments can be graded.");
 const {data:questions,error:questionError}=await supabase.from("assessment_questions").select("points").eq("assessment_id",attempt.assessment_id);
 if(questionError) throw new Error(questionError.message);
 const maxScore=(questions||[]).reduce((sum,q)=>sum+Number(q.points||0),0);
 if(score>maxScore) throw new Error("The score cannot exceed the total available points ("+maxScore+").");
 const {error}=await supabase.from("assessment_attempts").update({
   score,grading_notes:notes,graded_at:new Date().toISOString(),graded_by:user.id,status:"graded"
 }).eq("id",attemptId);
 if(error) throw new Error(error.message);
 revalidatePath("/admin/applications/"+attempt.application_id);
 redirect("/admin/applications/"+attempt.application_id);
}
