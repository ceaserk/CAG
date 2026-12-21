"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
const stages=["application_received","initial_screening","under_review","shortlisted","assessment_invited","interview_invited","final_review","selected","rejected"];
export async function updateApplicationStage(formData:FormData){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/admin/login");
 const {data:profile}=await supabase.from("profiles").select("is_active").eq("id",user.id).maybeSingle();if(!profile?.is_active)throw new Error("Your recruiter access is not active.");
 const id=String(formData.get("id")||"");const next=String(formData.get("stage")||"");if(!id||!stages.includes(next))throw new Error("Invalid application stage.");
 const {data:current,error:readError}=await supabase.from("applications").select("stage").eq("id",id).single();if(readError)throw new Error(readError.message);
 const {error}=await supabase.from("applications").update({stage:next,updated_at:new Date().toISOString()}).eq("id",id);if(error)throw new Error(error.message);
 const {error:eventError}=await supabase.from("application_events").insert({application_id:id,actor_id:user.id,from_stage:current.stage,to_stage:next,note:"Stage updated from recruiter workspace."});
 if(eventError)throw new Error(eventError.message);
 revalidatePath("/admin/applications");redirect("/admin/applications");
}
