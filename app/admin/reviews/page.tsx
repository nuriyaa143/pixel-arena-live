import { requireOwner } from '../auth';
import { moderate } from './actions';
import { signOut } from '../actions';
export const dynamic='force-dynamic';
type Item={id:string;state:string;created_at:string;content:{name:string;message:string;rating:number}};
export default async function ReviewAdmin({searchParams}:{searchParams:Promise<{page?:string;status?:string}>}){
 const client=await requireOwner(); const q=await searchParams;const n=Number(q.page??1);const page=Number.isInteger(n)&&n>=1&&n<=10000?n:1;
 const {data,error}=await client.rpc('pa6_admin_feedback',{p_kind:'review',p_page:page});
 const result=data as {rows:Item[];hasMore:boolean}|null;
 return <main className="shell admin-dashboard"><header className="admin-header"><div><div className="section-tag"><span/> PIXEL ARENA</div><h1>Müştəri rəyləri</h1></div><form action={signOut}><button className="button outline">Çıxış</button></form></header><nav className="admin-nav"><a href="/admin">İdarə paneli</a><a href="/admin/reviews">Rəylər</a></nav>
 {q.status&&<p role="status">{q.status==='saved'?'Dəyişiklik saxlanıldı.':q.status==='invalid'?'Təsdiqi və məlumatı yoxla.':'Dəyişiklik saxlanılmadı.'}</p>}
 {error||!result?<p role="alert">Rəylər yüklənmədi.</p>:<section className="admin-section">{!result.rows.length?<p>Rəy yoxdur.</p>:result.rows.map(r=><article className="panel admin-box" key={r.id}><h3>{r.content.name} · {r.content.rating}/5</h3><p>{r.content.message}</p><p>{r.state==='published'?'Dərc edilib':'Təsdiq gözləyir'} · {new Date(r.created_at).toLocaleString('az-AZ',{timeZone:'Asia/Baku'})}</p><div className="admin-actions">{r.state==='pending'&&<form action={moderate}><input type="hidden" name="id" value={r.id}/><button className="button primary" name="action" value="publish">Dərc et</button></form>}<form action={moderate}><input type="hidden" name="id" value={r.id}/><label className="admin-check"><input type="checkbox" name="confirm" value="yes" required/> Silinməni təsdiqlə</label><button className="button outline" name="action" value="remove">Sil</button></form></div></article>)}<nav className="admin-nav">{page>1&&<a href={`/admin/reviews?page=${page-1}`}>Əvvəlki</a>}{result.hasMore&&page<10000&&<a href={`/admin/reviews?page=${page+1}`}>Növbəti</a>}</nav></section>}</main>;
}
