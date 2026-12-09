'use server';
import { requireOwner } from '../auth';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { copyFromForm } from '../../lib/copy-form';
const get=(f:FormData,k:string)=>String(f.get(k)??'').trim();
export async function saveContent(f:FormData){
 const db=await requireOwner(); const kind=get(f,'kind'); let failed=true;
 try {
  if(kind==='copy'||kind==='article_add'||kind==='article_archive'){
   const key=kind==='article_add'?'article/'+get(f,'slug'):get(f,'key'); const revision=Number(get(f,'revision')); const article=/^article\/[a-z0-9-]{1,80}$/.test(key);
   if(!article&&!['about','blog','contact'].includes(key)) throw Error();
   const value=kind==='article_archive'?{}:copyFromForm(key,f);
   if(!value||typeof value!=='object'||Array.isArray(value)||JSON.stringify(value).length>30000) throw Error();
   if(kind==='copy'&&Number.isInteger(revision)&&revision>=1){const r=await db.rpc('pa3_admin_save_copy',{p_key:key,p_value:value,p_revision:revision});failed=!!r.error;}
   else if(article&&(kind==='article_add'||kind==='article_archive')&&(kind!=='article_archive'||get(f,'confirm')==='yes')){const r=await db.rpc('pa4_change_article',{p_key:key,p_action:kind==='article_add'?'add':'archive',p_value:value,p_revision:revision||0});failed=!!r.error;}
  }else if(['game','game_visibility','tournament','player'].includes(kind)){
   const id=get(f,'id'); if(id&&!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) throw Error();
   const values={id,title:get(f,'title'),description:get(f,'description'),zone:get(f,'zone'),genre:get(f,'genre'),image:get(f,'image'),starts:get(f,'starts'),status:get(f,'status'),result:get(f,'result'),nickname:get(f,'nickname'),score:Number(get(f,'score')),listed:f.has('listed'),suspended:f.has('suspended'),archived:get(f,'archived')==='true'};
   if(kind==='game_visibility'&&get(f,'confirm')!=='yes') throw Error();
   if(kind==='game'&&(!['pc','ps','vr'].includes(values.zone)||!values.title||!values.genre||!values.description)) throw Error();
   if(values.image&&!/^\/(?!\/)[a-zA-Z0-9/_.-]+$/.test(values.image)&&!/^https:\/\//.test(values.image)) throw Error();
   const r=await db.rpc('pa2_admin_edit_content',{p_kind:kind,p_values:values});failed=!!r.error;
  }
 }catch{failed=true;}
 revalidatePath('/', 'layout');redirect('/admin/content?status='+(failed?'failed':'saved'));
}
