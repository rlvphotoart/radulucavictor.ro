import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import worker from '../dist/server/index.js';
import {editorialSitemapEntries} from '../editorial-pages.mjs';
const data=JSON.parse(await readFile(new URL('../content.json',import.meta.url),'utf8'));
const origin=data.deployment.customDomain,entries=editorialSitemapEntries(data);
const sitemap=await (await worker.fetch(new Request(origin+'/sitemap.xml'))).text();
assert.equal(entries.length,20);
assert.equal(new Set(entries.map(x=>x.url)).size,20);
let links=0;
for(const entry of entries){
 const url=new URL(entry.url),locale=url.pathname.startsWith('/ro/')?'ro':'en';
 const response=await worker.fetch(new Request(entry.url));assert.equal(response.status,200,url.pathname);
 assert.match(response.headers.get('Content-Type'),/^text\/html/);
 const html=await response.text();
 assert.ok(html.includes('<html lang="'+locale+'">'),url.pathname);
 assert.ok(html.includes('rel="canonical" href="'+entry.url+'"'));
 for(const language of ['en','ro'])assert.ok(html.includes('hreflang="'+language+'" href="'+entry[language]+'"'));
 assert.equal((html.match(/<h1>/g)||[]).length,1);
 assert.ok(!html.includes('src="app.js"')&&!html.includes('src="/app.js"'));
 assert.ok(html.includes('src="/analytics.js"')&&html.includes('G-5ZHXSYY5M6'));
 assert.ok(html.includes('contact@radulucavictor.ro')&&html.includes('Radu_Luca_Victor_Recruiter_CV.pdf'));
 assert.ok(!/tel:|"telephone"/.test(html));
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 const page=schema['@graph'].find(x=>x['@id']===entry.url+'#page');
 assert.equal(page.inLanguage,locale);assert.equal(page.url,entry.url);
 assert.ok(schema['@graph'].some(x=>x['@type']==='BreadcrumbList'));
 assert.ok(sitemap.includes('<loc>'+entry.url+'</loc>'));
 const bare=await worker.fetch(new Request(entry.url.slice(0,-1)+'?utm_source=linkedin'));
 assert.equal(bare.status,308);assert.equal(bare.headers.get('Location'),entry.url+'?utm_source=linkedin');
 const file=await worker.fetch(new Request(entry.url+'index.html?view=read'));
 assert.equal(file.status,308);assert.equal(file.headers.get('Location'),entry.url+'?view=read');
 const head=await worker.fetch(new Request(entry.url,{method:'HEAD'}));assert.equal(head.status,200);assert.equal((await head.arrayBuffer()).byteLength,0);
 for(const match of html.matchAll(/(?:href|src)="(\/(?!\/)[^"?#]+)(?:[?#][^"]*)?"/g)){
  let path=match[1];const target=await worker.fetch(new Request(origin+path));assert.ok([200,308].includes(target.status),url.pathname+' links to '+path+' ('+target.status+')');links++;
 }
}
for(const path of ['/projects/not-a-project/','/ro/proiecte/unknown/','/about/not-a-page/'])assert.equal((await worker.fetch(new Request(origin+path))).status,404,path);
for(const locale of ['en','ro']){
 const html=await (await worker.fetch(new Request(origin+(locale==='en'?'/':'/ro.html')))).text();
 assert.ok(html.includes('class="portfolio-menu"'));
 assert.ok(html.includes('href="'+(locale==='en'?'/about/':'/ro/despre/')+'"'));
 for(const slug of ['neonobservatory','adb-validation-console','aura-desk'])assert.ok(html.includes('href="'+(locale==='en'?'/projects/':'/ro/proiecte/')+slug+'/"'));
}
console.log(JSON.stringify({passed:true,editorial_pages:entries.length,checked_internal_assets_and_links:links,localized_canonicals:true,semantic_static_content:true,query_preserving_redirects:true,no_soft_404:true,no_3d_editorial_bundle:true}));
