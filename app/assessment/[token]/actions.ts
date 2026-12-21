"use server";
import { createClient } from "@/lib/supabase/server";
export async function submitCandidateAssessment(token:string,answers:Record<string,string>) {
 if(typeof token!=="string"||token.length<32||token.length>128) throw new Error("This assessment link is invalid.");
 if(!answers||typeof answers!=="object"||Array.isArray(answers)) throw new Error("Please check your answers and try again.");
 const {data,error}=await (await createClient()).rpc("cag_submit_assessment",{p_token:token,p_answers:answers});
 if(error) throw new Error("We could not submit your assessment. Please try again.");
 if(!data?.ok) throw new Error(data?.message||"Your assessment could not be submitted.");
 return data;
}
