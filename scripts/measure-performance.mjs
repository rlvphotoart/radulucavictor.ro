import {readFile, readdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {resolve, relative} from 'node:path';

// Static resource budgets, not a browser benchmark. gzip is a comparable local
// estimate; production transport, cache hits and device timings can differ.
const root=resolve(new URL('..',import.meta.url).pathname);
const baseline=process.argv[2] || '26d185606e08843bec0bc860031af3bb89c9c0eb';
if (!/^[a-zA-Z0-9._/-]+$/.test(baseline)) throw Error('Invalid baseline Git reference');
const size=bytes=>({raw_bytes:bytes.length, gzip_estimate_bytes:gzipSync(bytes).length});
const old=path=>{try{return execFileSync('git',['show',baseline+':'+path],{cwd:root,maxBuffer:10*1024*1024});}catch{return null;}};
const current=async path=>{try{return await readFile(resolve(root,path));}catch{return null;}};
const before={},after={};
for(const path of ['public/app.js','public/analytics.js','public/assets/worker.glb','public/assets/portrait-960.webp','public/assets/manrope.ttf','public/assets/instrumentserif.ttf']){
  const previous=old(path), now=await current(path);if(previous)before[path]=size(previous);if(now)after[path]=size(now);
}
for(const path of ['public/assets/manrope.woff2','public/assets/instrumentserif.woff2']){
  const now=await current(path);if(now)after[path]=size(now);
}
async function htmlFiles(directory){
  const files=[];
  for(const entry of await readdir(directory,{withFileTypes:true})){
    const path=resolve(directory,entry.name);
    if(entry.isDirectory())files.push(...await htmlFiles(path));
    else if(entry.name.endsWith('.html'))files.push(path);
  }return files;
}
const routes=[];
for(const filename of await htmlFiles(resolve(root,'public'))){
  const path='/'+relative(resolve(root,'public'),filename), html=await readFile(filename,'utf8');
  const scriptRefs=[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(x=>x[1]);
  const uses3DBundle=scriptRefs.some(path=>/(^|\/)app\.js$/.test(path));
  const preloadedFonts=[...html.matchAll(/<link\b[^>]*\bhref="([^"]+)"[^>]*\bas="font"/g)].map(x=>x[1]);
  routes.push({path,html_raw_bytes:Buffer.byteLength(html),scripts:scriptRefs,preloaded_fonts:preloadedFonts,
    includes_3d_bundle:uses3DBundle,includes_optional_model_request:uses3DBundle?'only when animation enabled; never initial reader/reduced motion':false});
}
const oldFonts=(before['public/assets/manrope.ttf']?.raw_bytes||0)+(before['public/assets/instrumentserif.ttf']?.raw_bytes||0);
const newFonts=(after['public/assets/manrope.woff2']?.raw_bytes||0)+(after['public/assets/instrumentserif.woff2']?.raw_bytes||0);
console.log(JSON.stringify({measurement:'local_static_resource_budget',baseline_commit:baseline,
  limitations:['Not Core Web Vitals or Lighthouse measurements','gzip values are local estimates, not observed production transfer sizes','No claim of physical-device speed improvement'],
  before,after,font_payload:{before_raw_bytes:oldFonts,after_raw_bytes:newFonts,saved_raw_bytes:oldFonts-newFonts,reduction_percent:Math.round((1-newFonts/oldFonts)*1000)/10},
  initial_reader_or_reduced_motion_model_bytes:0,normal_presentation_optional_model_raw_bytes:after['public/assets/worker.glb']?.raw_bytes||0,
  routes},null,2));
