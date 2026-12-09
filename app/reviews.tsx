'use client';
import { useEffect,useRef,useState,type FormEvent } from 'react';
type Review = {id:string;name:string;message:string;rating:number};
export default function Reviews() {
 const [reviews,setReviews] = useState<Review[]>([]);
 const [loading,setLoading] = useState(true);
 const [error,setError] = useState(false);
 const [busy,setBusy] = useState(false);
 const [notice,setNotice] = useState('');
 const requestId = useRef<string | null>(null);
 useEffect(()=>{let active=true; fetch('/api/reviews',{cache:'no-store'}).then(async r=>{if(!r.ok) throw Error();const data=await r.json(); if(active) setReviews(data.reviews);}).catch(()=>{if(active)setError(true);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault(); if(busy)return; const form=e.currentTarget;const values=new FormData(form);setBusy(true);setNotice('');
  try {requestId.current ??= crypto.randomUUID();const r=await fetch('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:values.get('name'),message:values.get('message'),rating:Number(values.get('rating')),requestId:requestId.current})});const data=await r.json();setNotice(data.message);if(r.ok){form.reset();requestId.current=null;}}catch{setNotice('Bağlantı xətası. Yenidən yoxla.');}finally{setBusy(false);}
 }
 return <section className="shell section reviews" aria-labelledby="reviews-title"><div className="section-header"><div><div className="section-tag"><span/> OYUNÇU RƏYLƏRİ</div><h2 id="reviews-title">Rəylər<span>.</span></h2></div><p>Təcrübəni bizimlə paylaş.</p></div>
 {loading ? <p>Rəylər yüklənir…</p> : error ? <p role="alert">Rəylər hazırda yüklənmir.</p> : !reviews.length ? <p>Hələ dərc edilmiş rəy yoxdur.</p> : <div className="price-grid">{reviews.map(r=><figure className="panel review" key={r.id}><p aria-label={`${r.rating}/5`}>{'★'.repeat(Math.max(0,Math.min(5,r.rating)))} <span>{r.rating}/5</span></p><blockquote>{r.message}</blockquote><figcaption>{r.name}</figcaption></figure>)}</div>}
 <form className="panel review-form" onSubmit={submit} onChange={()=>{requestId.current=null;}}><h3>Rəy əlavə et</h3><label>Ad və ya ləqəb<input name="name" required minLength={2} maxLength={60} disabled={busy}/></label><label>Qiymət<select name="rating" defaultValue="5" disabled={busy}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} / 5</option>)}</select></label><label>Rəyin<textarea name="message" required minLength={5} maxLength={600} rows={4} disabled={busy}/></label><button className="button primary" disabled={busy}>{busy?'Göndərilir…':'Rəy göndər'}</button><p role="status">{notice}</p><small>Rəylər admin təsdiqindən sonra saytda göstərilir.</small></form></section>;
}
