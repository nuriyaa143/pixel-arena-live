import { NextResponse } from 'next/server';
import { loadPublicContent } from '../../lib/public-content';
export const dynamic='force-dynamic';
export async function GET(){const data=await loadPublicContent();return data?NextResponse.json(data,{headers:{'Cache-Control':'no-store'}}):NextResponse.json({message:'Məzmun yüklənmədi.'},{status:503});}
