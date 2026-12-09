import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { publicDatabase } from '../../lib/supabase';
export const dynamic = 'force-dynamic';
const reply = (message: string, status: number) => NextResponse.json({message}, {status});
export async function GET() {
  try {
    const {data,error} = await publicDatabase().rpc('pa6_reviews');
    return error ? reply('Rəylər yüklənmədi.',503) : NextResponse.json({reviews:data ?? []});
  } catch { return reply('Rəylər yüklənmədi.',503); }
}
export async function POST(request: NextRequest) {
  if (request.headers.get('origin') !== request.nextUrl.origin) return reply('Sorğu qəbul edilmədi.',403);
  if (Number(request.headers.get('content-length')) > 4096) return reply('Məlumat çox uzundur.',413);
  try {
    const raw = await request.text();
    if (raw.length > 4096) return reply('Məlumat çox uzundur.',413);
    const {name,message,rating,requestId} = JSON.parse(raw);
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 60 || /[\r\n]/.test(name) || typeof message !== 'string' || message.trim().length < 5 || message.trim().length > 600 || !Number.isInteger(rating) || rating < 1 || rating > 5) return reply('Ad, rəy və qiyməti yoxla.',400);
    const token = process.env.ARENA_CONTACT_GATEWAY_TOKEN;
    const url = process.env.SUPABASE_URL;
    if (!url || !token || !/^[a-f0-9]{64}$/.test(token)) return reply('Rəy göndərmə xidməti hazırda aktiv deyil.',503);
    const id = typeof requestId === 'string' && /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(requestId) ? requestId : randomUUID();
    const result = await fetch(`${url.replace(/\/$/,'')}/functions/v1/contact-delivery`,{method:'POST',cache:'no-store',signal:AbortSignal.timeout(12000),headers:{'Content-Type':'application/json','x-pixel-contact-gateway':token,'x-pixel-feedback-kind':'review'},body:JSON.stringify({id,name:name.trim(),message:message.trim(),rating})});
    const data = await result.json();
    if (!result.ok || data.code !== 'sent') return reply(data.code === 'rate' ? 'Göndərmə həddi dolub. Bir qədər sonra yenidən yoxla.' : 'Rəy göndərilmədi.',data.code === 'rate' ? 429 : 503);
    return reply('Rəyin göndərildi. Admin təsdiqindən sonra görünəcək.',201);
  } catch { return reply('Rəy göndərilmədi. Məlumatı yoxla.',400); }
}
