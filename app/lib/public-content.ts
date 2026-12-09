import 'server-only';
import { publicDatabase } from './supabase';
import type { PublicContent } from './content';
export async function loadPublicContent():Promise<PublicContent|undefined>{
 try{
  const db=publicDatabase();
  const [copy,catalog]=await Promise.all([db.rpc('pa3_site_copy'),db.rpc('pa2_content')]);
  if(copy.error||catalog.error||!copy.data||!catalog.data)return undefined;
  return {copy:copy.data,catalog:catalog.data} as PublicContent;
 }catch{return undefined;}
}
