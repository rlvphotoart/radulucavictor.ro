// Local static preview of public/ (GitHub Pages behaviour: directory index.html, 404.html).
import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {join,extname,normalize} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('./public/',import.meta.url));
const port=Number(process.env.PORT)||4173;
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.pdf':'application/pdf','.woff2':'font/woff2','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8','.xml':'application/xml'};
async function resolve(pathname){
 let p=normalize(join(root,decodeURIComponent(pathname)));
 if(!p.startsWith(root))return null;
 try{if((await stat(p)).isDirectory())p=join(p,'index.html');await stat(p);return p;}catch{return null;}
}
http.createServer(async(req,res)=>{
 const {pathname}=new URL(req.url,'http://localhost');
 const file=await resolve(pathname);
 if(!file){res.writeHead(404,{'Content-Type':types['.html']});res.end(await readFile(join(root,'404.html')).catch(()=>'Not found'));return;}
 res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(await readFile(file));
}).listen(port,'127.0.0.1',()=>console.log(`Local: http://127.0.0.1:${port}`));
