import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {homedir} from 'node:os';
import {execFileSync} from 'node:child_process';
import worker from '../dist/server/index.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const pdfPath=join(root,'public/assets/Radu_Luca_Victor_CV.pdf');
const origin='https://radulucavictor.ro';
// Extract in memory: no phone number is hardcoded, written to disk or logged.
let pdfText;
try {
  pdfText=execFileSync('pdftotext',[pdfPath,'-'],{encoding:'utf8',stdio:['ignore','pipe','ignore']});
}catch {
  const interpreters=[process.env.PDF_PYTHON,'python3',join(homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3')].filter(Boolean);
  for(const interpreter of interpreters) {
    try {
      pdfText=execFileSync(interpreter,['-c','from pypdf import PdfReader; import sys; print("\\n".join(page.extract_text() or "" for page in PdfReader(sys.argv[1]).pages))',pdfPath],{encoding:'utf8',stdio:['ignore','pipe','ignore']});
      break;
    }catch{}
  }
}
assert.equal(typeof pdfText,'string','PDF extraction requires pdftotext or Python with pypdf; set PDF_PYTHON if necessary.');
const matches=pdfText.match(/(?:\+?40[\s().-]*)?0?7(?:[\s().-]*\d){8}/g)||[];
assert.ok(matches.length>0,'The downloadable CV must retain its phone contact.');
const normalize=value=>String(value).replace(/[^0-9]/g,'');
const variants=new Set(matches.flatMap(value=>{const digits=normalize(value);return [digits,digits.slice(-9),'0'+digits.slice(-9)];}));
function assertNoPhone(value,location) {
  const digits=normalize(value);
  assert.ok(![...variants].some(number=>digits.includes(number)),`Phone contact exposed in ${location}`);
  assert.ok(!/tel:/i.test(String(value)),`Telephone link exposed in ${location}`);
}
assertNoPhone(await readFile(join(root,'content.json'),'utf8'),'content.json');
const textExtensions=new Set(['.html','.js','.mjs','.css','.svg','.txt','.xml','.json']);
let checkedAssets=0;
async function inspect(directory) {
  for(const entry of await readdir(directory,{withFileTypes:true})) {
    const path=join(directory,entry.name);
    if(entry.isDirectory())await inspect(path);
    else if(entry.isFile()&&textExtensions.has(extname(entry.name))) {
      assertNoPhone(await readFile(path,'utf8'),path.slice(root.length));checkedAssets++;
    }
  }
}
await inspect(join(root,'public'));
let calls=0;
for(const language of ['en','ro']) {
  for(const name of ['rlv_get_cv','rlv_get_projects','rlv_get_website_links','rlv_get_maintenance_context']) {
    const args=['rlv_get_cv','rlv_get_projects'].includes(name)?{language}:{};
    const response=await worker.fetch(new Request(origin+'/mcp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:++calls,method:'tools/call',params:{name,arguments:args}})}));
    assert.equal(response.status,200,`${name} must remain available`);
    const result=await response.json();assert.equal(result.result.isError,false,`${name} must succeed`);
    assertNoPhone(JSON.stringify(result),`${name} (${language})`);
  }
}
for(const filename of ['Radu_Luca_Victor_CV.pdf','Radu_Luca_Victor_Recruiter_CV.pdf']) {
const expected=await readFile(join(root,'public/assets',filename));
for(const method of ['GET','HEAD']) {
  const response=await worker.fetch(new Request(origin+'/assets/'+filename,{method}));
  assert.equal(response.status,200);
  assert.equal(response.headers.get('Content-Type'),'application/pdf');
  assert.equal(response.headers.get('Content-Disposition'),'attachment; filename="'+filename+'"');
  assert.equal(response.headers.get('X-Robots-Tag'),'noindex, nofollow, noarchive, nosnippet');
  const bytes=Buffer.from(await response.arrayBuffer());
  if(method==='GET')assert.ok(bytes.equals(expected),'PDF download must retain its original bytes');
  else assert.equal(bytes.length,0,'PDF HEAD must not include a body');
}
}
console.log(JSON.stringify({passed:true,phone_retained_in_download:true,public_text_assets_checked:checkedAssets,mcp_calls_checked:calls,pdf_get_and_head_attachment:true,pdf_indexing_disabled:true,pdf_bytes_unchanged:true},null,2));
