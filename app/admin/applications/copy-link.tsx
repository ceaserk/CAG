"use client";
import { useState } from "react";
export default function CopyAssessmentLink({href}:{href:string}) {
 const [copied,setCopied]=useState(false);
 async function copy() {
  try { await navigator.clipboard.writeText(new URL(href,window.location.origin).toString()); setCopied(true); }
  catch { setCopied(false); }
 }
 return <div className="invite-link-row"><code>{href}</code><button type="button" className="btn outline" onClick={copy}>{copied?"Copied":"Copy link"}</button></div>;
}
