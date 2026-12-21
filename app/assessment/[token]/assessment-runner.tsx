"use client";
import { useEffect,useRef,useState } from "react";
import { submitCandidateAssessment } from "./actions";
type Question={id:string;prompt:string;question_type:"mcq"|"written";options:string[];points:number};
type Assessment={status:string;candidate_name:string;job_title:string;title:string;instructions:string;assessment_type:string;auto_submit:boolean;deadline_at:string|null;questions:Question[];score:number|null};
export default function AssessmentRunner({token,assessment}:{token:string;assessment:Assessment}) {
 const [answers,setAnswers]=useState<Record<string,string>>({});
 const [remaining,setRemaining]=useState<number|null>(assessment.deadline_at?Math.max(0,Math.ceil((new Date(assessment.deadline_at).getTime()-Date.now())/1000)):null);
 const [submitting,setSubmitting]=useState(false);
 const [result,setResult]=useState<any>(assessment.status==="submitted"||assessment.status==="graded"?{ok:true,status:assessment.status,objective_score:assessment.score}:null);
 const [error,setError]=useState("");
 const submitted=useRef(false);
 useEffect(()=>{if(!assessment.deadline_at||result)return;const update=()=>setRemaining(Math.max(0,Math.ceil((new Date(assessment.deadline_at as string).getTime()-Date.now())/1000)));update();const timer=window.setInterval(update,1000);return()=>window.clearInterval(timer);},[assessment.deadline_at,result]);
 async function submit() {
  if(submitted.current||result)return;
  submitted.current=true;setSubmitting(true);setError("");
  try { const response=await submitCandidateAssessment(token,answers);setResult(response); }
  catch(e) { submitted.current=false;setError(e instanceof Error?e.message:"Submission failed. Please try again."); }
  finally { setSubmitting(false); }
 }
 useEffect(()=>{if(remaining===0&&assessment.auto_submit&&!result&&!submitted.current)void submit();},[remaining,assessment.auto_submit,result]);
 const clock=remaining===null?null:`${Math.floor(remaining/60).toString().padStart(2,"0")}:${(remaining%60).toString().padStart(2,"0")}`;
 if(result) return <section className="candidate-assessment-card success-card"><div className="success-mark">✓</div><h2>Assessment submitted</h2><p>Thank you. Your responses have been securely received by CAG. {result.manual_grading_required?"Written responses will be reviewed by the recruitment team.":"Your objective answers have been scored."}</p>{result.objective_score!==null&&result.objective_score!==undefined&&<p><strong>Objective points: {result.objective_score}</strong></p>}<p>You may close this page.</p></section>;
 return <section className="candidate-assessment-card"><div className="assessment-runner-head"><div><div className="eyebrow">CAG candidate assessment</div><h1>{assessment.title}</h1><p>{assessment.job_title}</p></div>{clock!==null&&<div className={remaining!==null&&remaining<=60?"assessment-clock urgent":"assessment-clock"}><small>Time remaining</small><strong>{clock}</strong></div>}</div><p className="assessment-welcome">Hello {assessment.candidate_name}. Please complete each question and submit your answers before the time limit expires.</p>{assessment.instructions&&<div className="assessment-instructions">{assessment.instructions}</div>}<form onSubmit={e=>{e.preventDefault();void submit();}}>{assessment.questions.map((q,index)=><div className="candidate-question" key={q.id}><div className="question-heading"><strong>Question {index+1}</strong><span>{q.points} points</span></div><p>{q.prompt}</p>{q.question_type==="mcq"?<div className="candidate-options">{q.options.map(option=><label key={option}><input type="radio" name={q.id} value={option} checked={answers[q.id]===option} onChange={()=>setAnswers(prev=>({...prev,[q.id]:option}))}/><span>{option}</span></label>)}</div>:<textarea rows={5} maxLength={10000} value={answers[q.id]||""} onChange={e=>setAnswers(prev=>({...prev,[q.id]:e.target.value}))} placeholder="Type your response here..."/>}</div>)}{error&&<div className="notice error-notice">{error}</div>}<p className="assessment-privacy">Your responses are submitted securely to Candidate Assessment Group. Do not refresh or close this page before submitting.</p><button className="btn submit-btn" type="submit" disabled={submitting}>{submitting?"Submitting...":"Submit assessment"}</button></form></section>;
}
