type CagEmail = { to: string[]; subject: string; html: string };
export async function sendCagEmail({to,subject,html}:CagEmail):Promise<boolean> {
 const apiKey=process.env.RESEND_API_KEY;
 const from=process.env.CAG_FROM_EMAIL;
 if(!apiKey||!from||!to.length) return false;
 try {
  const response=await fetch("https://api.resend.com/emails",{
   method:"POST",
   headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json"},
   body:JSON.stringify({from,to,subject,html})
  });
  return response.ok;
 } catch { return false; }
}
export function escapeEmailHtml(value:string) {
 return value.replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]||char));
}
export function emailShell(content:string) {
 return `<div style="margin:0;background:#f4f6fa;padding:32px 12px;font-family:Arial,sans-serif;color:#263247"><div style="max-width:600px;margin:0 auto;background:#fff;border:1px solid #e3e8ef;border-radius:12px;overflow:hidden"><div style="background:#10213f;padding:24px 30px;color:#fff"><div style="font-size:22px;font-weight:700;letter-spacing:1px">CAG</div><div style="font-size:10px;letter-spacing:2px;color:#d8c69b;margin-top:4px">CANDIDATE ASSESSMENT GROUP</div></div><div style="padding:30px;line-height:1.7;font-size:14px">${content}</div><div style="padding:18px 30px;background:#f8f9fb;color:#7b8797;font-size:11px">Candidate Assessment Group · United States recruitment</div></div></div>`;
}
