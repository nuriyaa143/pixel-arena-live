import { notFound } from 'next/navigation';
import Arena from '../arena';
import { routes, type ArenaPath } from '../routes';
import { liveArticles } from '../lib/content';
import { loadPublicContent } from '../lib/public-content';
import { cache } from 'react';
export const dynamic='force-dynamic';
type PageProps={params:Promise<{segments:string[]}>};
const load=cache(loadPublicContent);
async function resolveRoute({params}:PageProps){
 const {segments}=await params;
 const match=routes.find(({path})=>path==='/'+segments.join('/'));
 if(match)return match;
 if(segments.length===2&&segments[0]==='bloq'&&/^[a-z0-9-]{1,80}$/.test(segments[1]))return {path:`/bloq/${segments[1]}` as ArenaPath,title:'Pixel Universe'};
 notFound();
}
export async function generateMetadata(props:PageProps){
 const route=await resolveRoute(props);
 const content=route.path.startsWith('/bloq/')?await load():undefined;
 const article=content?liveArticles(content.copy).find(a=>route.path===`/bloq/${a.slug}`):undefined;
 return {title:`${article?.title??route.title} — Pixel Arena`};
}
export default async function Page(props:PageProps){
 const route=await resolveRoute(props);
 const needsContent=route.path.startsWith('/bloq')||route.path.startsWith('/oyun-zonalari/')||['/haqqimizda','/elaqe','/turnirler','/liderler'].includes(route.path);
 const content=needsContent?await load():undefined;
 if(content&&route.path.startsWith('/bloq/')&&!liveArticles(content.copy).some(a=>route.path===`/bloq/${a.slug}`))notFound();
 return <Arena path={route.path} content={content} contentError={needsContent&&!content}/>;
}
