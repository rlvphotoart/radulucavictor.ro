import {editorialSitemapEntries} from '../editorial-pages.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import worker from '../dist/server/index.js';
const origin='https://radulucavictor.ro';
const content=JSON.parse(await readFile(new URL('../content.json',import.meta.url),'utf8'));
const robots=await (await worker.fetch(new Request(origin+'/robots.txt'))).text();
assert.ok(robots.includes('Sitemap: '+origin+'/sitemap.xml'));
assert.ok(!robots.includes('Disallow: /assets/'),'PDF crawlers must be able to observe X-Robots-Tag noindex');
const sitemap=await (await worker.fetch(new Request(origin+'/sitemap.xml'))).text();
const pageCount=2+editorialSitemapEntries(content).length;
assert.equal((sitemap.match(/<url>/g)||[]).length,pageCount);
assert.equal((sitemap.match(/hreflang="en"/g)||[]).length,pageCount);
assert.equal((sitemap.match(/hreflang="ro"/g)||[]).length,pageCount);
assert.equal((sitemap.match(/hreflang="x-default"/g)||[]).length,pageCount);
assert.equal((sitemap.match(new RegExp('<lastmod>'+content.seo.contentModified+'</lastmod>','g'))||[]).length,2+editorialSitemapEntries(content).filter(x=>x.date===content.seo.contentModified).length);
assert.ok(!sitemap.includes('.pdf'));
for(const [locale,path] of [['en','/'],['ro','/ro.html']]){
 const response=await worker.fetch(new Request(origin+path));assert.equal(response.status,200);
 const html=await response.text();
 assert.ok(html.includes('<html lang="'+locale+'">'));
 assert.ok(html.includes('rel="canonical" href="'+origin+path+'"'));
 assert.ok(html.includes('<a class="read-toggle" href="?view=read">'));
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 const profile=schema['@graph'].find(x=>x['@type']==='ProfilePage');
 const person=schema['@graph'].find(x=>x['@type']==='Person');
 assert.equal(profile.mainEntity['@id'],person['@id']);
 assert.equal(profile.inLanguage,locale);assert.equal(profile.url,origin+path);
 assert.equal(person.worksFor.name,'Akkodis');assert.equal(person.hasCredential.length,content[locale].education.certificates.filter(x=>x.credentialId).length);
 assert.ok(!JSON.stringify(schema).includes('telephone'));
 assert.ok(html.includes(content[locale].meta.title.replace(/&/g,'&amp;')));
}
for(const [path,destination] of [['/index','/'],['/index.html','/'],['/ro','/ro.html'],['/ro/','/ro.html']]){
 const response=await worker.fetch(new Request(origin+path+'?utm_source=linkedin&view=read'));
 assert.equal(response.status,308);assert.equal(response.headers.get('Location'),origin+destination+'?utm_source=linkedin&view=read');
}
const www=await worker.fetch(new Request('https://www.radulucavictor.ro/ro.html?utm_source=linkedin'));
assert.equal(www.status,308);assert.equal(www.headers.get('Location'),origin+'/ro.html?utm_source=linkedin');
const rpc=await worker.fetch(new Request('https://www.radulucavictor.ro/mcp'));
assert.equal(rpc.status,405,'MCP endpoint behavior is preserved before canonical redirects');
for(const filename of ['Radu_Luca_Victor_CV.pdf','Radu_Luca_Victor_Recruiter_CV.pdf']){
 const response=await worker.fetch(new Request(origin+'/assets/'+filename));
 assert.equal(response.status,200);assert.match(response.headers.get('X-Robots-Tag'),/noindex/);
}
console.log(JSON.stringify({passed:true,localized_metadata:true,profile_schema:true,reciprocal_sitemap:true,query_preserving_redirects:true,pdf_noindex_crawlable:true,immediate_reader_link:true}));
