// Checks the static GitHub Pages output in public/: pages, links, SEO, privacy and no animation code.
import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {homedir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {editorialSitemapEntries} from '../editorial-pages.mjs';
import {solutionContent} from '../solution-content.mjs';
import {businessContent} from '../business-content.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),pub=join(root,'public');
const data=JSON.parse(await readFile(join(root,'content.json'),'utf8')),origin=data.deployment.customDomain;
const fileFor=path=>join(pub,path.endsWith('/')?path+'index.html':path);
const exists=async p=>{try{return (await stat(p)).isFile();}catch{return false;}};
const read=path=>readFile(fileFor(path),'utf8');

// Pages: homepage + editorial
const entries=[{url:origin+'/',en:origin+'/',ro:origin+'/ro.html'},{url:origin+'/ro.html',en:origin+'/',ro:origin+'/ro.html'},...editorialSitemapEntries(data)];
assert.equal(new Set(entries.map(x=>x.url)).size,entries.length);
const sitemap=await read('/sitemap.xml');
let links=0;
for(const entry of entries){
 const path=entry.url.slice(origin.length),locale=path.startsWith('/ro')?'ro':'en';
 const html=await read(path);
 assert.ok(html.includes('<html lang="'+locale+'">'),path);
 assert.ok(html.includes('rel="canonical" href="'+entry.url+'"'),path+' canonical');
 for(const l of ['en','ro'])assert.ok(html.includes('hreflang="'+l+'" href="'+entry[l]+'"'),path+' hreflang '+l);
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1,path+' single h1');
 const unescape=v=>v.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"');
 const titleText=unescape(html.match(/<title>([^<]*)<\/title>/)[1]),descText=unescape(html.match(/<meta name="description" content="([^"]*)"/)[1]);
 assert.ok(titleText.length<=60,path+' search title over 60 characters: '+titleText.length);
 assert.ok(descText.length<=160,path+' meta description over 160 characters: '+descText.length);
 assert.ok(html.includes('href="/site.css"')&&html.includes('src="/analytics.js"')&&html.includes('G-5ZHXSYY5M6'),path+' assets');
 assert.ok(!/app\.js"|tour\.mjs|worker\.glb|tour-stage/.test(html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,'')),path+' no animation bundle');
 assert.ok(html.includes('contact@radulucavictor.ro')&&html.includes('Radu_Luca_Victor_Recruiter_CV.pdf'),path+' contact');
 assert.ok(!/tel:|"telephone"/.test(html));
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 assert.ok(schema['@graph'].some(x=>x['@type']==='Person'));
 assert.ok(sitemap.includes('<loc>'+entry.url+'</loc>'),path+' in sitemap');
 for(const m of html.matchAll(/(?:href|src)="(\/(?!\/)[^"?#]*)(?:[?#][^"]*)?"/g)){assert.ok(await exists(fileFor(m[1])),path+' links to missing '+m[1]);links++;}
 for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(html.includes('id="'+m[1]+'"'),path+' missing anchor #'+m[1]);
}
assert.equal((sitemap.match(/<url>/g)||[]).length,entries.length);
assert.ok(!sitemap.includes('.pdf'));
assert.ok((await read('/robots.txt')).includes('Sitemap: '+origin+'/sitemap.xml'));

// Homepage content
for(const [locale,path] of [['en','/'],['ro','/ro.html']]){
 const html=await read(path),c=data[locale];
 for(const r of c.experience.roles)assert.ok(html.includes(r.name.replace(/&/g,'&amp;')),locale+' role '+r.name);
 for(const x of c.education.certificates)assert.ok(html.includes((x.displayName||x.name).replace(/&/g,'&amp;').replace(/'/g,'&#39;')),locale+' certificate '+x.name);
 for(const slug of ['aristocut','neonobservatory','adb-validation-console','aura-desk'])assert.ok(html.includes((locale==='en'?'/projects/':'/ro/proiecte/')+slug+'/'),locale+' case '+slug);
 const person=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'].find(x=>x['@type']==='Person');
 assert.equal(person.worksFor.name,'Akkodis');
}
// Aristocut pitch for barbershop owners
for(const path of ['/projects/aristocut/','/ro/proiecte/aristocut/']){const html=await read(path);assert.ok(html.includes('id="pitch"')&&html.includes('/assets/Platforma-barbershop-pitch.pdf'),path+' pitch');}

// For businesses: client page with a working form and a noindex confirmation page
for(const [locale,path,sent] of [['en','/for-business/','/for-business/sent/'],['ro','/ro/pentru-afaceri/','/ro/pentru-afaceri/trimis/']]){
 const html=await read(path);
 assert.ok(html.includes('action="https://formsubmit.co/contact@radulucavictor.ro"')&&html.includes('method="POST"'),path+' form');
 assert.ok(html.includes('name="_next" value="'+origin+sent+'"')&&html.includes('name="_honey"')&&html.includes('name="_captcha" value="false"')&&html.includes('name="budget"'),path+' form fields');
 assert.ok(!/[0-9] ?(?:lei|€)\/|pre[tț] fix|price list/i.test(html),path+' no price list');
 for(const slug of ['aristocut','neonobservatory','adb-validation-console'])assert.ok(html.includes((locale==='en'?'/projects/':'/ro/proiecte/')+slug+'/'),path+' offer '+slug);
 assert.ok(html.includes('https://prolot.vercel.app/')&&html.includes('Pilot'),path+' ProLot pilot');
 for(const x of solutionContent[locale]){
  const sp=path+x.slug+'/',page=await read(sp);
  assert.ok(html.includes('href="'+sp+'"'),path+' links to '+sp);
  assert.ok(page.includes('id="brief"')&&page.includes('action="https://formsubmit.co/contact@radulucavictor.ro"'),sp+' form');
  assert.ok(page.includes('<option selected>'+businessContent[locale].types[x.formType].replace(/&/g,'&amp;')+'</option>'),sp+' preselected type');
  assert.ok(page.includes(x.proofNote.replace(/&/g,'&amp;').replace(/'/g,'&#39;').replace(/"/g,'&quot;')),sp+' evidence qualifier');
 }
 const done=await read(sent);assert.ok(done.includes('name="robots" content="noindex"')&&!sitemap.includes(sent),sent+' noindex');
 assert.ok((await read(locale==='en'?'/':'/ro.html')).includes('href="'+path+'"'),locale+' home links to business page');
}

// No animation code anywhere in the published CSS/JS
const css=await read('/site.css');
assert.ok(!/@keyframes|animation\s*:|transition\s*:/.test(css),'site.css has no animations');

// Phone number stays only in the downloadable PDFs
const pdfPath=join(pub,'assets/Radu_Luca_Victor_CV.pdf');let pdfText;
try{pdfText=execFileSync('pdftotext',[pdfPath,'-'],{encoding:'utf8',stdio:['ignore','pipe','ignore']});}catch{
 for(const py of [process.env.PDF_PYTHON,'python3'].filter(Boolean)){try{pdfText=execFileSync(py,['-c','from pypdf import PdfReader; import sys; print("\\n".join(p.extract_text() or "" for p in PdfReader(sys.argv[1]).pages))',pdfPath],{encoding:'utf8',stdio:['ignore','pipe','ignore']});break;}catch{}}}
let phoneChecked=false;
if(typeof pdfText==='string'){
 const matches=pdfText.match(/(?:\+?40[\s().-]*)?0?7(?:[\s().-]*\d){8}/g)||[];
 assert.ok(matches.length>0,'The downloadable CV keeps its phone contact');
 const digits=v=>String(v).replace(/\D/g,''),variants=new Set(matches.flatMap(v=>{const d=digits(v);return [d,d.slice(-9),'0'+d.slice(-9)];}));
 const check=(text,where)=>{const d=digits(text);assert.ok(![...variants].some(n=>d.includes(n)),'Phone exposed in '+where);};
 check(await readFile(join(root,'content.json'),'utf8'),'content.json');
 const walk=async dir=>{for(const ent of await readdir(dir,{withFileTypes:true})){const p=join(dir,ent.name);if(ent.isDirectory())await walk(p);else if(['.html','.js','.css','.svg','.txt','.xml','.json'].includes(extname(ent.name)))check(await readFile(p,'utf8'),p.slice(root.length));}};
 await walk(pub);phoneChecked=true;
}else if(process.env.CI){throw Error('PDF text extraction unavailable in CI');}
console.log(JSON.stringify({passed:true,pages:entries.length,internal_links_checked:links,no_animation_code:true,phone_privacy_checked:phoneChecked}));
