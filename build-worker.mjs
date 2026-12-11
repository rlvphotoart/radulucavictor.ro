import './build.mjs';
import {readFile,readdir,writeFile,mkdir} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root=fileURLToPath(new URL('.',import.meta.url));
const types={'.glb':'model/gltf-binary','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.pdf':'application/pdf','.ttf':'font/ttf','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.xml':'application/xml'};
const assets={};
async function collect(directory,prefix='') {
  for(const entry of await readdir(directory,{withFileTypes:true})) {
    const rel=prefix+entry.name;
    if(entry.isDirectory())await collect(join(directory,entry.name),rel+'/');
    else if(entry.isFile()&&extname(entry.name) in types) {
      const body=await readFile(join(directory,entry.name));const text=['.html','.css','.js','.svg','.txt','.xml'].includes(extname(entry.name));
      assets['/'+rel]={type:types[extname(entry.name)],encoding:text?'utf8':'base64',body:body.toString(text?'utf8':'base64')};
    }
  }
}
await collect(join(root,'public'));
const source=await readFile(join(root,'content.json'),'utf8');
const context={project_id:'appgprj_6aca9f6ed00c8191854483ddea0fdfc5',origin:'https://radulucavictor.ro',domains:['radulucavictor.ro','www.radulucavictor.ro'],default_language:'en',languages:['en','ro'],content_sha256:createHash('sha256').update(source).digest('hex'),source_layout:{content:'content.json',frontend_build:'build.mjs',browser_source:'public/tour.mjs',character_source:'public/builders.mjs',static_source:'public/',worker_source:'worker/runtime.mjs',worker_build:'build-worker.mjs',deployment_manifest:'.openai/hosting.json'},workflow:'Use the authenticated Sites tools and the plugin maintenance skill. Read current Site state and open its source before editing. Preserve project identity, domain bindings and audience. This tool does not grant permission to publish or change settings.'};
await mkdir(join(root,'worker'),{recursive:true});
await writeFile(join(root,'worker/index.js'),`const ASSETS=${JSON.stringify(assets)};\nconst CV=${source};\nconst SITE_CONTEXT=${JSON.stringify(context)};\n${await readFile(join(root,'worker/runtime.mjs'),'utf8')}\nexport default createWorker(ASSETS,CV,SITE_CONTEXT);\n`);
execFileSync('bash',['scripts/build.sh'],{cwd:root,stdio:'inherit'});
console.log('Embedded '+Object.keys(assets).length+' website assets and 4 read-only MCP tools.');
