export async function onRequest({request:req,env}){
 const origin=req.headers.get('Origin');const headers={'Access-Control-Allow-Origin':'https://rising4chaos.pages.dev','Vary':'Origin','Cache-Control':'no-store','Content-Type':'application/json','X-Content-Type-Options':'nosniff'};
 const reply=(status)=>new Response(JSON.stringify({ok:status===200}),{status,headers});
 if(origin!=='https://rising4chaos.pages.dev'||new URL(req.url).pathname!='/survey')return reply(403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type'}});
 if(req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json'))return reply(405);
 try{
 const reader=req.body.getReader();let size=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>4096){await reader.cancel();return reply(413);}chunks.push(value);}const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
 const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));if(!d||typeof d.nick!=='string'||typeof d.comment!=='string'||d.website!==''||typeof d.token!=='string'||d.token.length>2048)return reply(400);
 const nick=d.nick.trim(),comment=d.comment.trim();if(!/^[a-zA-Z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]{2,20}$/.test(nick)||!/^[a-zA-Z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ .,!?-]{1,200}$/.test(comment))return reply(400);
 const ip=req.headers.get('CF-Connecting-IP');if(!ip)return reply(403);
 const verify=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:d.token,remoteip:ip})});const v=await verify.json();if(!v.success||v.hostname!==new URL('https://rising4chaos.pages.dev').hostname||v.action!=='survey')return reply(403);
 const day=new Date().toISOString().slice(0,10);const monday=new Date(day+'T00:00:00Z');monday.setUTCDate(monday.getUTCDate()-((monday.getUTCDay()+6)%7));const week=monday.toISOString().slice(0,10);const nextMonday=new Date(monday);nextMonday.setUTCDate(nextMonday.getUTCDate()+7);const weekEnd=nextMonday.toISOString().slice(0,10);const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(env.RATE_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);const digest=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(week+'|'+ip));const tag=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
 const result=await env.DB.prepare('INSERT INTO responses(day,ip_tag,nick,comment) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM responses WHERE day>=? AND day<? AND ip_tag=?)<2 AND (SELECT COUNT(*) FROM responses WHERE day=?)<200').bind(day,tag,nick,comment,week,weekEnd,tag,day).run();if(result.meta.changes===1)return reply(200);const weekly=await env.DB.prepare('SELECT COUNT(*) AS n FROM responses WHERE day>=? AND day<? AND ip_tag=?').bind(week,weekEnd,tag).first();return reply(weekly.n>=2?429:503);
 }catch{return reply(400);}
}
