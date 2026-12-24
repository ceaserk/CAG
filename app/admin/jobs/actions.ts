"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
function slugify(value:string){return value.toLowerCase().trim().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,75)}
type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;
async function resolveOrganization(supabase:SupabaseServerClient, value:FormDataEntryValue|null){
 const name=String(value||"").trim();
 if(!name)throw new Error("A hiring organization is required.");
 const slug=slugify(name)||"hiring-organization";
 const {data,error}=await supabase.from("organizations").upsert({name,slug},{onConflict:"slug"}).select("id").single();
 if(error||!data)throw new Error(error?.message||"Could not save the hiring organization.");
 return data.id as string;
}
export async function createJob(formData:FormData){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/admin/login");
 const {data:profile}=await supabase.from("profiles").select("is_active").eq("id",user.id).maybeSingle();
 if(!profile?.is_active)throw new Error("Your recruiter access is not active.");
 const title=String(formData.get("title")||"").trim();
 if(!title)throw new Error("A job title is required.");
 const organizationId=await resolveOrganization(supabase,formData.get("organization_name"));
 const base=slugify(title)||"new-role";
 const slug=base+"-"+Math.random().toString(36).slice(2,7);
 const numeric=(v:FormDataEntryValue|null)=>v?Number(v):null;
 const status=String(formData.get("status")||"draft");
 const {error}=await supabase.from("jobs").insert({
  title,slug,organization_id:organizationId,created_by:user.id,
  summary:String(formData.get("summary")||""),description:String(formData.get("description")||""),
  responsibilities:String(formData.get("responsibilities")||""),qualifications:String(formData.get("qualifications")||""),
  other_benefits:String(formData.get("other_benefits")||""),
  location_city:String(formData.get("location_city")||"")||null,location_state:String(formData.get("location_state")||"")||null,
  workplace_type:String(formData.get("workplace_type")||"onsite"),employment_type:String(formData.get("employment_type")||"full_time"),
  salary_min:numeric(formData.get("salary_min")),salary_max:numeric(formData.get("salary_max")),
  application_deadline:String(formData.get("application_deadline")||"")||null,status,
  published_at:status==="published"?new Date().toISOString():null
 });
 if(error)throw new Error(error.message);
 redirect("/admin/jobs");
}

export async function updateJob(formData:FormData){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/admin/login");
 const {data:profile}=await supabase.from("profiles").select("is_active").eq("id",user.id).maybeSingle();
 if(!profile?.is_active)throw new Error("Your recruiter access is not active.");
 const id=String(formData.get("id")||"");const title=String(formData.get("title")||"").trim();
 if(!id||!title)throw new Error("A job title is required.");
 const organizationId=await resolveOrganization(supabase,formData.get("organization_name"));
 const status=String(formData.get("status")||"draft");
 const numeric=(v:FormDataEntryValue|null)=>v?Number(v):null;
 const {error}=await supabase.from("jobs").update({
  title,organization_id:organizationId,summary:String(formData.get("summary")||""),
  description:String(formData.get("description")||""),responsibilities:String(formData.get("responsibilities")||""),
  qualifications:String(formData.get("qualifications")||""),other_benefits:String(formData.get("other_benefits")||""),location_city:String(formData.get("location_city")||"")||null,
  location_state:String(formData.get("location_state")||"")||null,workplace_type:String(formData.get("workplace_type")||"onsite"),
  employment_type:String(formData.get("employment_type")||"full_time"),salary_min:numeric(formData.get("salary_min")),
  salary_max:numeric(formData.get("salary_max")),application_deadline:String(formData.get("application_deadline")||"")||null,
  status,published_at:status==="published"?new Date().toISOString():null,updated_at:new Date().toISOString()
 }).eq("id",id);
 if(error)throw new Error(error.message);
 redirect("/admin/jobs");
}
export async function setJobStatus(formData:FormData){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/admin/login");
 const {data:profile}=await supabase.from("profiles").select("is_active").eq("id",user.id).maybeSingle();
 if(!profile?.is_active)throw new Error("Your recruiter access is not active.");
 const id=String(formData.get("id")||"");const status=String(formData.get("status")||"");
 if(!id||!["draft","published","closed","archived"].includes(status))throw new Error("Invalid vacancy status.");
 const {error}=await supabase.from("jobs").update({status,published_at:status==="published"?new Date().toISOString():null,updated_at:new Date().toISOString()}).eq("id",id);
 if(error)throw new Error(error.message);
 redirect("/admin/jobs");
}

export async function deleteJob(formData:FormData){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/admin/login");
 const {data:profile}=await supabase.from("profiles").select("is_active").eq("id",user.id).maybeSingle();
 if(!profile?.is_active)throw new Error("Your recruiter access is not active.");
 const id=String(formData.get("id")||"");
 if(!id)throw new Error("Choose a vacancy to remove.");
 const {data:job,error:jobError}=await supabase.from("jobs").select("id").eq("id",id).maybeSingle();
 if(jobError||!job)throw new Error("Vacancy not found or you do not have permission to remove it.");
 const {count,error:countError}=await supabase.from("applications").select("id",{count:"exact",head:true}).eq("job_id",id);
 if(countError)throw new Error(countError.message);
 if((count||0)>0){
  const {error}=await supabase.from("jobs").update({status:"archived",published_at:null,updated_at:new Date().toISOString()}).eq("id",id);
  if(error)throw new Error(error.message);
 } else {
  const {error}=await supabase.from("jobs").delete().eq("id",id);
  if(error)throw new Error(error.message);
 }
 revalidatePath("/admin/jobs");
 revalidatePath("/jobs");
 redirect("/admin/jobs");
}
