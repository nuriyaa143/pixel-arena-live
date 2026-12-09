// Shared validation for the owner-only content editor. No database credentials here.
import { safeImage, safeLink } from './content';
export const categories=['Tech Zone','Arena Life','Space Design','Pixel Stories','Level Up Business'] as const;
export const text=(form:FormData,key:string,max=5000,required=false)=>{
 const raw=form.get(key); const value=typeof raw==='string'?raw.trim():'';
 if(value.length>max||(required&&!value))throw Error('invalid_field');return value;
};
const rows=(form:FormData,prefix:string,fields:string[],limits:number[])=>{
 const columns=fields.map(field=>form.getAll(`${prefix}.${field}`));
 if(columns.some(c=>c.length!==columns[0].length)||columns[0].length>30)throw Error('invalid_rows');
 return columns[0].flatMap((_,i)=>{
  const parts=columns.map((c,j)=>{const v=typeof c[i]==='string'?(c[i] as string).trim():'';if(v.length>limits[j])throw Error('too_long');return v;});
  if(parts.every(v=>!v))return [];
  if(parts.some(v=>!v))throw Error('incomplete_row');return [parts];
 });
};
export function copyFromForm(key:string,form:FormData):Record<string,unknown>{
 if(key==='blog')return {headline:text(form,'headline',200,true),intro:text(form,'intro',1500,true)};
 if(key==='about')return {title:text(form,'title',120,true),missionTitle:text(form,'missionTitle',120,true),mission:text(form,'mission',4000,true),facilitiesTitle:text(form,'facilitiesTitle',120,true),facilities:rows(form,'facility',['title','detail'],[120,700]).map(([title,detail])=>({title,detail}))};
 if(key==='contact'){
  const email=text(form,'email',254),phone=text(form,'phone',50),mapUrl=text(form,'mapUrl',2000),instagram=text(form,'instagram',2000);
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('email');
  if(phone&&!/^\+?[0-9() .-]{5,50}$/.test(phone))throw Error('phone');
  if(mapUrl&&!safeLink(mapUrl))throw Error('map');
  if(instagram&&!/^@?[a-z0-9_.]{1,30}$/i.test(instagram)&&!/^https:\/\/(www\.)?instagram\.com\//i.test(instagram))throw Error('instagram');
  return {title:text(form,'title',120,true),intro:text(form,'intro',1500,true),phone,email,address:text(form,'address',500),instagram,mapUrl};
 }
 if(/^article\/[a-z0-9-]{1,80}$/.test(key)){
  const category=text(form,'category',100,true),image=text(form,'image',2000);
  if(!categories.includes(category as typeof categories[number])||(image&&safeImage(image,'')!==image))throw Error('article');
  const sections=rows(form,'section',['title','body'],[200,5000]);if(!sections.length)throw Error('empty_article');
  const sources=rows(form,'source',['publisher','title','url'],[150,250,2000]).map(([publisher,title,url])=>{if(!safeLink(url))throw Error('source_url');return {publisher,title,url};});
  return {title:text(form,'title',200,true),summary:text(form,'summary',1500,true),category,image,alt:text(form,'alt',300),sections,sources};
 }
 throw Error('invalid_key');
}
