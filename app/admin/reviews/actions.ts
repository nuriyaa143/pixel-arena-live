'use server';
import { requireOwner } from '../auth';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
export async function moderate(form:FormData){
 const client=await requireOwner();
 const id=String(form.get('id')??'');const action=String(form.get('action')??'');
 if(!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)||!['publish','remove'].includes(action)||(action==='remove'&&form.get('confirm')!=='yes')) redirect('/admin/reviews?status=invalid');
 const {error}=await client.rpc('pa6_moderate_review',{p_id:id,p_action:action});
 if(error) redirect('/admin/reviews?status=failed');
 revalidatePath('/');revalidatePath('/api/reviews');revalidatePath('/admin/reviews');redirect('/admin/reviews?status=saved');
}
