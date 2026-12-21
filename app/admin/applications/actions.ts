"use server";
import { randomBytes, createHash } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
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
 const {data:application,error:appError}=await supabase.from("applications").select("id,job_id,stage").eq("id",applicationId).single();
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
 revalidatePath("/admin/applications/"+applicationId);
 redirect("/admin/applications/"+applicationId+"?assessmentLink="+encodeURIComponent("/assessment/"+token));
}
