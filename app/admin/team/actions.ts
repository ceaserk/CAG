"use server";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {createAdminClient} from "@/lib/supabase/admin";

export async function inviteRecruiter(formData:FormData) {
 const session=await createClient();
 const {data:{user}}=await session.auth.getUser();
 if(!user) redirect("/admin/login");
 const {data:profile}=await session.from("profiles").select("role,is_active").eq("id",user.id).maybeSingle();
 if(!profile?.is_active||profile.role!=="super_admin"||user.app_metadata?.role!=="super_admin") throw new Error("Only the active Super Administrator can invite recruiters.");
 const name=String(formData.get("full_name")||"").trim();
 const email=String(formData.get("email")||"").trim().toLowerCase();
 if(name.length<2||name.length>160) throw new Error("Enter the recruiter's full name.");
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254) throw new Error("Enter a valid email address.");
 let admin;
 try { admin=createAdminClient(); } catch(e) { throw new Error(e instanceof Error?e.message:"Supabase admin configuration is missing."); }
 const site=(process.env.CAG_SITE_URL||"https://candidateassessmentgroup.com").replace(/\/$/,"");
 const {data,error}=await admin.auth.admin.inviteUserByEmail(email,{data:{full_name:name},redirectTo:site+"/auth/callback?next=/admin"});
 if(error||!data.user) throw new Error(error?.message||"The invitation could not be created.");
 const {error:roleError}=await admin.auth.admin.updateUserById(data.user.id,{app_metadata:{...data.user.app_metadata,role:"recruiter"}});
 if(roleError) throw new Error("The invitation was created, but the recruiter role could not be assigned. Contact the administrator.");
 const {error:profileError}=await admin.from("profiles").upsert({id:data.user.id,email,full_name:name,role:"recruiter",is_active:true});
 if(profileError) throw new Error("The invitation was created, but the recruiter profile could not be saved. Contact the administrator.");
 redirect("/admin/team?invite=sent");
}
