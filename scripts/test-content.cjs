const assert=require('node:assert/strict');
const fs=require('node:fs');const ts=require('typescript');const path=require('node:path');
let files=0;const errors=[];
function scan(dir){for(const f of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,f.name);if(f.isDirectory())scan(p);else if(/\.tsx?$/.test(f.name)&&!f.name.endsWith('.d.ts')){files++;const r=ts.transpileModule(fs.readFileSync(p,'utf8'),{fileName:p,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,isolatedModules:true},reportDiagnostics:true});for(const d of r.diagnostics??[])if(d.category===ts.DiagnosticCategory.Error)errors.push(p+': '+ts.flattenDiagnosticMessageText(d.messageText,' '));}}}
scan(path.resolve(__dirname,'../app'));assert.deepEqual(errors,[]);console.log(`PASS syntax transpilation: ${files} source files (not a full typecheck)`);
require.extensions['.ts']=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
const {copyFromForm}=require('../app/lib/copy-form.ts');const {liveArticles,safeImage,safeLink}=require('../app/lib/content.ts');
const form=fields=>{const f=new FormData();for(const [k,v] of fields)f.append(k,v);return f;};
const contact=form([['title','Əlaqə'],['intro','Bizə yaz'],['phone','+994 50 123 45 67'],['email','test@example.com'],['address','Bakı'],['instagram','pixel_arena'],['mapUrl','https://maps.example.com/arena']]);
assert.equal(copyFromForm('contact',contact).address,'Bakı');contact.set('mapUrl','javascript:alert(1)');assert.throws(()=>copyFromForm('contact',contact));
const about=form([['title','Haqqımızda'],['missionTitle','Missiya'],['mission','Oyun mədəniyyəti'],['facilitiesTitle','İmkanlar'],['facility.title','VR'],['facility.detail','VR oyunlar'],['facility.title',''],['facility.detail','']]);assert.deepEqual(copyFromForm('about',about).facilities,[{title:'VR',detail:'VR oyunlar'}]);
const article=form([['title','Yeni məqalə'],['summary','Oyun dünyası'],['category','Tech Zone'],['section.title','Başlıq'],['section.body','Mətn'],['source.publisher','Test'],['source.title','Mənbə'],['source.url','https://example.com']]);
const value=copyFromForm('article/yeni-meqale',article);const result=liveArticles({'article/yeni-meqale':value});assert.equal(result.length,1);assert.equal(result[0].slug,'yeni-meqale');assert.equal(result[0].sections[0][1],'Mətn');assert.equal(liveArticles({}).length,0);assert.equal(liveArticles().length,5);assert.throws(()=>copyFromForm('article/bad slug',article));article.set('category','invalid');assert.throws(()=>copyFromForm('article/yeni-meqale',article));assert.equal(safeImage('//bad.example/a'),'/hero.webp');assert.equal(safeLink('javascript:alert(1)'),undefined);
console.log('PASS content form, contact validation, about cards, article creation/reading, archived article exclusion, and URL guards');

// Isolated server-handler tests. The network/database and Next runtime are mocked.
const Module=require('node:module');const originalLoad=Module._load;
const calls=[];let allowed=true;let gatewayStatus=200;let gatewayCode='sent';
const fakeDb={rpc:async(name,args)=>{calls.push({name,args});return {data:name==='pa6_reviews'?[{id:'r',name:'Test',message:'Test rəy',rating:5}]:true,error:null};}};
class Redirect extends Error{constructor(location){super(location);this.location=location;}}
Module._load=function(name,parent,isMain){
 if(name==='next/server')return {NextResponse:{json:(data,opts={})=>({data,status:opts.status??200})}};
 if(name==='next/navigation')return {redirect:location=>{throw new Redirect(location);}};
 if(name==='next/cache')return {revalidatePath:()=>{}};
 if(name==='../auth'&&parent?.filename.includes('/app/admin/'))return {requireOwner:async()=>{if(!allowed)throw new Redirect('/admin/login');return fakeDb;}};
 if(name==='../../lib/supabase'&&parent?.filename.includes('/app/api/'))return {publicDatabase:()=>fakeDb};
 return originalLoad.apply(this,arguments);
};
(async()=>{
 const savedFetch=global.fetch;const savedUrl=process.env.SUPABASE_URL;const savedToken=process.env.ARENA_CONTACT_GATEWAY_TOKEN;
 try{
  const review=require('../app/api/reviews/route.ts');const contactRoute=require('../app/api/contact/route.ts');
  const moderate=require('../app/admin/reviews/actions.ts').moderate;const save=require('../app/admin/content/actions.ts').saveContent;
  process.env.SUPABASE_URL='https://example.invalid';process.env.ARENA_CONTACT_GATEWAY_TOKEN='0'.repeat(64);
  global.fetch=async(url,opts)=>{calls.push({url,headers:opts.headers,body:JSON.parse(opts.body)});return {ok:gatewayStatus===200,status:gatewayStatus,json:async()=>({code:gatewayCode})};};
  const req=(body,origin='https://arena.example')=>({headers:new Headers({origin}),nextUrl:{origin:'https://arena.example'},text:async()=>JSON.stringify(body)});
  const valid={name:'Test',message:'Yaxşı oyun məkanı',rating:5};
  assert.equal((await review.GET()).data.reviews[0].rating,5);
  assert.equal((await review.POST(req({...valid,rating:6}))).status,400);
  assert.equal((await review.POST(req(valid,'https://other.example'))).status,403);
  assert.equal((await review.POST(req(valid))).status,201);assert.equal(calls.at(-1).headers['x-pixel-feedback-kind'],'review');
  const msg={name:'Test',email:'test@example.com',subject:'Sual',message:'Salam'};
  assert.equal((await contactRoute.POST(req({...msg,email:'invalid'}))).status,400);
  assert.equal((await contactRoute.POST(req(msg))).status,201);assert.equal(calls.at(-1).headers['x-pixel-feedback-kind'],'message');assert.equal(calls.at(-1).body.subject,'Sual');
  gatewayStatus=429;gatewayCode='rate';assert.equal((await review.POST(req(valid))).status,429);assert.equal((await contactRoute.POST(req(msg))).status,429);
  delete process.env.ARENA_CONTACT_GATEWAY_TOKEN;assert.equal((await review.POST(req(valid))).status,503);assert.equal((await contactRoute.POST(req(msg))).status,503);
  const id='12345678-1234-4234-8234-123456789012';
  const expectRedirect=(promise,location)=>assert.rejects(promise,e=>e instanceof Redirect&&e.location===location);
  await expectRedirect(moderate(form([['id',id],['action','publish']])),'/admin/reviews?status=saved');assert.equal(calls.at(-1).name,'pa6_moderate_review');assert.equal(calls.at(-1).args.p_action,'publish');
  const before=calls.length;await expectRedirect(moderate(form([['id',id],['action','remove']])),'/admin/reviews?status=invalid');assert.equal(calls.length,before);
  await expectRedirect(moderate(form([['id',id],['action','remove'],['confirm','yes']])),'/admin/reviews?status=saved');assert.equal(calls.at(-1).args.p_action,'remove');
  const contentForm=form([['kind','copy'],['key','blog'],['revision','1'],['headline','Pixel Universe'],['intro','Oyun dünyası']]);
  await expectRedirect(save(contentForm),'/admin/content?status=saved');assert.equal(calls.at(-1).name,'pa3_admin_save_copy');assert.equal(calls.at(-1).args.p_value.headline,'Pixel Universe');
  allowed=false;const beforeDenied=calls.length;await expectRedirect(moderate(form([['id',id],['action','publish']])),'/admin/login');await expectRedirect(save(contentForm),'/admin/login');assert.equal(calls.length,beforeDenied);
  console.log('PASS mocked feedback API validation, successful gateway handoff, rate limits, missing configuration, review moderation, deletion confirmation, owner denial and content save');
 }finally{global.fetch=savedFetch;Module._load=originalLoad;if(savedUrl===undefined)delete process.env.SUPABASE_URL;else process.env.SUPABASE_URL=savedUrl;if(savedToken===undefined)delete process.env.ARENA_CONTACT_GATEWAY_TOKEN;else process.env.ARENA_CONTACT_GATEWAY_TOKEN=savedToken;}
})().catch(e=>{console.error(e);process.exitCode=1;});
