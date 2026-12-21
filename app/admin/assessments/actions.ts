"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function activeRecruiter() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: profile } = await supabase.from("profiles").select("is_active").eq("id", user.id).maybeSingle();
  if (!profile?.is_active) throw new Error("Your recruiter access is not active.");
  return supabase;
}

export async function createAssessment(formData: FormData) {
  const supabase = await activeRecruiter();
  const title = String(formData.get("title") || "").trim();
  const jobId = String(formData.get("job_id") || "");
  const type = String(formData.get("assessment_type") || "mcq");
  const durationRaw = String(formData.get("duration_minutes") || "");
  const duration = durationRaw ? Number(durationRaw) : null;
  if (!title || !jobId) throw new Error("Assessment title and vacancy are required.");
  if (!["mcq", "written", "aptitude", "mixed"].includes(type)) throw new Error("Choose a valid assessment format.");
  if (duration !== null && (!Number.isInteger(duration) || duration < 1 || duration > 480)) throw new Error("Duration must be between 1 and 480 minutes.");
  const { data, error } = await supabase.from("assessments").insert({
    title, job_id: jobId, assessment_type: type, duration_minutes: duration,
    auto_submit: formData.get("auto_submit") === "on", is_active: false,
    instructions: String(formData.get("instructions") || "").trim()
  }).select("id").single();
  if (error) throw new Error(error.message);
  redirect("/admin/assessments/" + data.id);
}

export async function addAssessmentQuestion(formData: FormData) {
  const supabase = await activeRecruiter();
  const assessmentId = String(formData.get("assessment_id") || "");
  const prompt = String(formData.get("prompt") || "").trim();
  const type = String(formData.get("question_type") || "mcq");
  const points = Number(formData.get("points") || 1);
  if (!assessmentId || !prompt) throw new Error("Question text is required.");
  if (!["mcq", "written"].includes(type)) throw new Error("Choose a valid question type.");
  const { data: assessment } = await supabase.from("assessments").select("assessment_type").eq("id", assessmentId).maybeSingle();
  if (!assessment) throw new Error("Assessment not found.");
  if (assessment.assessment_type === "written" && type !== "written") throw new Error("This assessment accepts written-response questions only.");
  if (["mcq", "aptitude"].includes(assessment.assessment_type) && type !== "mcq") throw new Error("This assessment accepts multiple-choice questions only.");
  if (!Number.isFinite(points) || points < 0 || points > 1000) throw new Error("Points must be between 0 and 1,000.");
  const options = String(formData.get("options") || "").split("\\n").map(x => x.trim()).filter(Boolean);
  const correct = String(formData.get("correct_answer") || "").trim();
  if (type === "mcq" && (options.length < 2 || !correct || !options.includes(correct))) {
    throw new Error("Multiple-choice questions need at least two options and a correct answer that matches one option.");
  }
  const { data: lastQuestion } = await supabase.from("assessment_questions").select("sort_order").eq("assessment_id", assessmentId).order("sort_order", { ascending: false }).limit(1).maybeSingle();
  const { error } = await supabase.from("assessment_questions").insert({
    assessment_id: assessmentId, prompt, question_type: type,
    options: type === "mcq" ? options : [], correct_answer: type === "mcq" ? correct : null,
    points, sort_order: (lastQuestion?.sort_order ?? -1) + 1
  });
  if (error) throw new Error(error.message);
  redirect("/admin/assessments/" + assessmentId);
}

export async function setAssessmentActive(formData: FormData) {
  const supabase = await activeRecruiter();
  const id = String(formData.get("id") || "");
  const active = String(formData.get("active") || "") === "true";
  if (!id) throw new Error("Assessment not found.");
  if (active) {
    const { count, error: countError } = await supabase.from("assessment_questions").select("id", { count: "exact", head: true }).eq("assessment_id", id);
    if (countError) throw new Error(countError.message);
    if (!count) throw new Error("Add at least one question before activating this assessment.");
  }
  const { error } = await supabase.from("assessments").update({ is_active: active, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
  redirect("/admin/assessments/" + id);
}
