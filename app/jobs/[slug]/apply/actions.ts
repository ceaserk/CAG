"use server";
import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { sendCagEmail,escapeEmailHtml,emailShell } from "@/lib/email";

export async function submitApplication(formData:FormData) {
 const supabase=await createClient();
 const jobId=String(formData.get("job_id")||"");
 const candidateName=String(formData.get("candidate_name")||"").trim();
 const candidateEmail=String(formData.get("candidate_email")||"").trim().toLowerCase();
 const candidatePhone=String(formData.get("candidate_phone")||"").trim();
 const city=String(formData.get("city")||"").trim();
 const state=String(formData.get("state")||"").trim();
 const coverLetter=String(formData.get("cover_letter")||"").trim();
 const file=formData.get("resume");
 if(!jobId||candidateName.length<2||candidateName.length>160) throw new Error("Enter your full name.");
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidateEmail)||candidateEmail.length>254) throw new Error("Enter a valid email address.");
 if(candidatePhone.length>40||city.length>100||state.length>100||coverLetter.length>12000) throw new Error("One or more fields are too long.");
 if(!(file instanceof File)||file.size===0) throw new Error("Please attach your resume.");
 if(file.size>5*1024*1024) throw new Error("Your resume must be 5 MB or smaller.");
 const allowed=["application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
 if(!allowed.includes(file.type)) throw new Error("Please upload a PDF, DOC or DOCX resume.");
 const {data:job,error:jobError}=await supabase.from("jobs").select("id,title,slug,application_deadline,created_by").eq("id",jobId).eq("status","published").maybeSingle();
 if(jobError||!job) throw new Error("This vacancy is no longer accepting applications.");
 if(job.application_deadline&&new Date(job.application_deadline+"T23:59:59")<new Date()) throw new Error("The application deadline has passed.");
 const {data:questions,error:questionError}=await supabase.from("screening_questions").select("id,question,question_type,options,is_required").eq("job_id",jobId).order("sort_order");
 if(questionError) throw new Error("We could not load the application questions. Please try again.");
 let answers:Record<string,string>={};
 try { const raw=String(formData.get("screening_answers")||"{}");const parsed=JSON.parse(raw);if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error();answers=parsed; }
 catch { throw new Error("Please review your screening answers and try again."); }
 for(const question of questions||[]) {
  const answer=String(answers[question.id]||"").trim();
  if(question.is_required&&!answer) throw new Error("Please answer all required screening questions.");
  if(answer&&["yes_no","single_choice","multiple_choice"].includes(question.question_type)) {
   const options=question.question_type==="yes_no"?["Yes","No"]:(Array.isArray(question.options)?question.options.map(String):[]);
   if(!options.includes(answer)) throw new Error("One of your screening answers is not valid.");
  }
 }
 const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"-").slice(-100);
 const path=jobId+"/"+randomUUID()+"-"+safeName;
 const upload=await supabase.storage.from("candidate-resumes").upload(path,file,{contentType:file.type,upsert:false});
 if(upload.error) throw new Error("Resume upload failed. Please try again.");
 const {error:insertError}=await supabase.from("applications").insert({
  job_id:jobId,assigned_to:job.created_by,candidate_name:candidateName,candidate_email:candidateEmail,
  candidate_phone:candidatePhone||null,city:city||null,state:state||null,
  resume_path:path,cover_letter:coverLetter||null,screening_answers:answers
 });
 if(insertError) throw new Error("We couldn't submit your application. Please try again.");
 const name=escapeEmailHtml(candidateName);const title=escapeEmailHtml(job.title);
 const site=(process.env.CAG_SITE_URL||"https://candidateassessmentgroup.com").replace(/\/$/,"");
 const candidateEmailSent=await sendCagEmail({
  to:[candidateEmail],subject:"We received your CAG application",
  html:emailShell(`<p>Hello ${name},</p><h2 style="color:#10213f">Your application has been received.</h2><p>Thank you for applying for <strong>${title}</strong>. Candidate Assessment Group has successfully received your application, and the hiring team will review it.</p><p>Please keep an eye on your email inbox and your spam/junk folder for updates, interview invitations, or any further instructions from our recruitment team. We recommend checking both folders regularly so you do not miss an important message.</p><p>Thank you for your interest in Candidate Assessment Group. We appreciate your application.</p><p>Best regards,<br/>Candidate Assessment Group</p><p><a href="${site}/jobs" style="display:inline-block;background:#10213f;color:#fff;padding:11px 18px;border-radius:6px;text-decoration:none">View opportunities</a></p>`)
 });
 const recruiterTo=(process.env.CAG_RECRUITER_NOTIFICATION_EMAIL||"").split(",").map(x=>x.trim()).filter(Boolean);
 if(recruiterTo.length) await sendCagEmail({
  to:recruiterTo,subject:"New application received: "+job.title,
  html:emailShell(`<h2 style="color:#10213f">New candidate application</h2><p><strong>Vacancy:</strong> ${title}</p><p><strong>Candidate:</strong> ${name}</p><p><strong>Email:</strong> ${escapeEmailHtml(candidateEmail)}</p><p><strong>Location:</strong> ${escapeEmailHtml([city,state].filter(Boolean).join(", ")||"Not provided")}</p><p>Sign in to the CAG recruiter workspace to review the application and resume.</p><p><a href="${site}/admin/applications" style="display:inline-block;background:#10213f;color:#fff;padding:11px 18px;border-radius:6px;text-decoration:none">Open recruiter workspace</a></p>`)
 });
 return {success:true,confirmationEmailSent:candidateEmailSent};
}
