import { requireOwner } from '../auth';
export const dynamic = 'force-dynamic';
type Message = {id:string;created_at:string;content:{name:string;email:string;subject:string;message:string}};
export default async function Messages({searchParams}:{searchParams:Promise<{page?:string}>}) {
 const client=await requireOwner(); const q=await searchParams; const n=Number(q.page||1); const page=Number.isInteger(n)&&n>=1&&n<=10000?n:1;
 const {data,error}=await client.rpc('pa6_admin_feedback',{p_kind:'message',p_page:page});
 const result=data as {rows:Message[];hasMore:boolean}|null;
 return <main className="shell admin-dashboard"><h1>Əlaqə mesajları</h1><nav className="admin-nav"><a href="/admin">İdarə paneli</a><a href="/admin/reviews">Rəylər</a></nav>{error||!result?<p role="alert">Mesajlar yüklənmədi.</p>:<section>{result.rows.length===0&&<p>Mesaj yoxdur.</p>}{result.rows.map(m=><article className="panel admin-box" key={m.id}><h2>{m.content.subject}</h2><p>{m.content.name} · {m.content.email}</p><p>{new Date(m.created_at).toLocaleString('az-AZ',{timeZone:'Asia/Baku'})}</p><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{m.content.message}</p></article>)}<nav className="admin-nav">{page>1&&<a href={`/admin/messages?page=${page-1}`}>Əvvəlki</a>}{result.hasMore&&page<10000&&<a href={`/admin/messages?page=${page+1}`}>Növbəti</a>}</nav></section>}</main>;
}
