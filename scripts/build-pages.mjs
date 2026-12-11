import {writeFile, mkdir, rm} from 'node:fs/promises';

for (const path of ['.nojekyll', '404.html', 'ro/index.html']) {
  await rm(new URL('../public/'+path, import.meta.url), {force:true});
}
await import('../build-worker.mjs');

// GitHub Pages publishes public/. Keep the original Worker build for checks
// and optional future server hosting, but do not publish its MCP entry point.
await writeFile(new URL('../public/.nojekyll', import.meta.url), '');
await mkdir(new URL('../public/ro/', import.meta.url), {recursive: true});
await writeFile(new URL('../public/ro/index.html', import.meta.url), `<!doctype html>
<html lang="ro"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<title>CV în română — Radu Luca Victor</title><link rel="canonical" href="https://radulucavictor.ro/ro.html">
<meta http-equiv="refresh" content="0;url=/ro.html">
<script>location.replace('/ro.html'+location.search+location.hash)</script></head>
<body><a href="/ro.html">Deschide CV-ul în română</a></body></html>`);
await writeFile(new URL('../public/404.html', import.meta.url), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Page not found — Radu Luca Victor</title></head>
<body><main><h1>Page not found / Pagina nu a fost găsită</h1>
<p><a href="/">English CV</a> · <a href="/ro.html">CV în română</a></p></main></body></html>`);
console.log('GitHub Pages output ready in public/.');
