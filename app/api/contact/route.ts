import { randomUUID } from 'node:crypto';
import { NextRequest,NextResponse } from 'next/server';
export const dynamic='force-dynamic';
const reply=(message:string,status:number)=>NextResponse.json({message},{status});
export async function POST(req:NextRequest){
 if(req.headers.get('origin')!==req.nextUrl.origin)return reply('Sorğu qəbul edilmədi.',403);
 if(Number(req.headers.get('content-length'))>16000)return reply('Mesaj çox uzundur.',413);
 try{const raw=await req.text();if(raw.length>16000)return reply('Mesaj çox uzundur.',413);const v=JSON.parse(raw);const clean=(k:string,max:number)=>typeof v[k]==='string'&&v[k].trim().length>0&&v[k].trim().length<=max?v[k].trim():'';const name=clean('name',120),email=clean('email',254),subject=clean('subject',140),message=clean('message',3000);if(!name||!subject||!message||!/^\S+@\S+\.\S+$/.test(email))return reply('Məlumatları yoxla.',400);
 const token=process.env.ARENA_CONTACT_GATEWAY_TOKEN,url=process.env.SUPABASE_URL;if(!url||!token||!/^[a-f0-9]{64}$/.test(token))return reply('Mesaj xidməti aktiv deyil.',503);
 const r=await fetch(`${url.replace(/\/$/,'')}/functions/v1/contact-delivery`,{method:'POST',cache:'no-store',signal:AbortSignal.timeout(12000),headers:{'Content-Type':'application/json','x-pixel-contact-gateway':token,'x-pixel-feedback-kind':'message'},body:JSON.stringify({id:randomUUID(),name,email,subject,message})});const data=await r.json();if(!r.ok||data.code!=='sent')return reply('Mesaj göndərilmədi.',r.status===429?429:503);return reply('Mesajınız göndərildi.',201);
 }catch{return reply('Mesaj göndərilmədi.',400);}
}
