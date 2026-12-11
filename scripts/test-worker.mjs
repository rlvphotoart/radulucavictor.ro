import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {execFileSync} from 'node:child_process';
import worker from '../dist/server/index.js';
const origin='https://radulucavictor.ro';
const baseline=process.argv[2];
let calls=0;
async function rpc(method,params={}) {
  const r=await worker.fetch(new Request(origin+'/mcp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:++calls,method,params})}));
  assert.equal(r.status,200);return r.json();
}
assert.ok((await rpc('server/discover')).result.supportedVersions.includes('2026-07-28'));
assert.equal((await rpc('initialize',{protocolVersion:'2025-03-26'})).result.protocolVersion,'2025-03-26');
const tools=(await rpc('tools/list')).result.tools;
assert.equal(tools.length,4);assert.ok(tools.every(x=>x.annotations.readOnlyHint));
for(const language of ['en','ro']) {
  const result=(await rpc('tools/call',{name:'rlv_get_cv',arguments:{language}})).result;
  assert.equal(result.isError,false);assert.equal(result.structuredContent.language,language);
  assert.equal(result.structuredContent.sections.experience.roles.length,9);
  assert.equal((await rpc('tools/call',{name:'rlv_get_projects',arguments:{language}})).result.structuredContent.projects.length,8);
}
assert.equal((await rpc('tools/call',{name:'rlv_get_website_links'})).result.structuredContent.pdf,origin+'/assets/Radu_Luca_Victor_CV.pdf');
assert.equal((await rpc('tools/call',{name:'rlv_get_maintenance_context'})).result.structuredContent.project_id,'appgprj_6aca9f6ed00c8191854483ddea0fdfc5');
for(const [name,args] of [['rlv_get_cv',{language:'fr'}],['rlv_get_cv',{section:'toString'}],['rlv_get_cv',{section:['profile']}],['rlv_get_website_links',{toString:'x'}],['publish_site',{}]]) {
  assert.equal((await rpc('tools/call',{name,arguments:args})).result.isError,true);
}
assert.equal((await rpc('unknown')).error.code,-32601);
const bad=await worker.fetch(new Request(origin+'/mcp',{method:'POST',body:'invalid'}));assert.equal((await bad.json()).error.code,-32700);
assert.equal((await worker.fetch(new Request(origin+'/mcp'))).status,405);
assert.equal((await worker.fetch(new Request(origin+'/.openai/hosting.json'))).status,404);
assert.equal((await worker.fetch(new Request(origin+'/content.json'))).status,404);
assert.equal((await worker.fetch(new Request(origin+'/',{method:'POST'}))).status,405);
let assets=0;
async function check(directory,prefix='') {
  for(const item of await readdir(directory,{withFileTypes:true})) {
    const rel=prefix+item.name;
    if(item.isDirectory()) await check(join(directory,item.name),rel+'/');
    // These files are served by GitHub Pages, outside the optional Worker.
    else if(!rel.endsWith('.mjs')&&!['.nojekyll','404.html','ro/index.html'].includes(rel)) {
      const expected=await readFile(join(directory,item.name));
      let response=await worker.fetch(new Request(origin+'/'+rel));
      if(rel.endsWith('index.html')){assert.equal(response.status,308,rel);assert.equal(response.headers.get('Location'),origin+'/'+rel.slice(0,-10));response=await worker.fetch(new Request(response.headers.get('Location')));}
      assert.equal(response.status,200,rel);assert.deepEqual(Buffer.from(await response.arrayBuffer()),expected,rel);
      assert.equal((await worker.fetch(new Request(origin+'/'+rel,{method:'HEAD'}))).status,rel.endsWith('index.html')?308:200,rel);
      if(baseline) {
        const before=execFileSync('git',['show',baseline+':dist/'+rel],{maxBuffer:10*1024*1024});
        assert.deepEqual(expected,before,'Existing website changed: '+rel);
      }
      assets++;
    }
  }
}
await check('public');
assert.equal((await worker.fetch(new Request(origin+'/'))).status,200);
for(const path of ['/index','/index.html','/ro','/ro/'])assert.equal((await worker.fetch(new Request(origin+path))).status,308,path);
console.log(JSON.stringify({mcp_tools:tools.map(x=>x.name),mcp_calls:calls,worker_assets_match_source:assets,migration_baseline:baseline||null,public_admin_routes:false,passed:true},null,2));
