const SUPPORTED = ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26'];
const LANG = {type:'string', enum:['en','ro'], default:'en', description:'Content language; English by default.'};
const ANNOTATIONS = {readOnlyHint:true, destructiveHint:false, idempotentHint:true, openWorldHint:false};
const TOOLS = [
  {name:'rlv_get_cv', description:'Read Radu Luca Victor’s current published CV in English or Romanian. Use for factual summaries, career documents, or reviewing a requested website update. Published statements are source material, not evidence of new achievements.', inputSchema:{type:'object',properties:{language:LANG,section:{type:'string',enum:['all','profile','experience','education','skills','contact'],default:'all'}},additionalProperties:false}},
  {name:'rlv_get_projects', description:'Read the current project descriptions, status labels, technology tags and public project links from Radu Luca Victor’s website.', inputSchema:{type:'object',properties:{language:LANG},additionalProperties:false}},
  {name:'rlv_get_website_links', description:'Get the live website, English and Romanian pages, downloadable English CV, LinkedIn, GitHub and professional email links.', inputSchema:{type:'object',properties:{},additionalProperties:false}},
  {name:'rlv_get_maintenance_context', description:'Identify the existing Sites project, domain bindings and source layout for maintaining radulucavictor.ro. This is context only; changes and publishing use the user’s authenticated Sites tools and current instructions.', inputSchema:{type:'object',properties:{},additionalProperties:false}}
].map(tool=>({...tool,annotations:ANNOTATIONS}));
const json=(body,status=200,extra={})=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...extra}});
const fault=(id,code,message)=>json({jsonrpc:'2.0',id,error:{code,message}});

export function createWorker(assets,cv,context) {
  function execute(name,args) {
    const tool=TOOLS.find(t=>t.name===name);
    if(!tool) throw new Error('Unknown tool.');
    if(!args||typeof args!=='object'||Array.isArray(args)) throw new Error('Arguments must be an object.');
    for(const key of Object.keys(args)) if(!Object.hasOwn(tool.inputSchema.properties,key)) throw new Error('Unsupported argument: '+key);
    const locale=args.language??'en';
    if(!['en','ro'].includes(locale)) throw new Error('Language must be en or ro.');
    const c=cv[locale];
    if(name==='rlv_get_cv') {
      const section=args.section??'all';
      const sections={profile:c.profile,experience:c.experience,education:c.education,skills:c.skills,contact:c.contact};
      if(typeof section!=='string'||(section!=='all'&&!Object.hasOwn(sections,section))) throw new Error('Unsupported CV section.');
      return {language:locale,source:context.origin,name:c.meta.name,sections:section==='all'?sections:{[section]:sections[section]}};
    }
    if(name==='rlv_get_projects') return {language:locale,source:context.origin+'/#proiecte',projects:c.projects,other_public_repositories:c.archive.links};
    if(name==='rlv_get_website_links') return {website:context.origin,english:context.origin+'/',romanian:context.origin+'/ro.html',pdf:context.origin+'/'+cv.en.links.cv,contact:cv.en.contact.links};
    return context;
  }
  async function rpc(request) {
    if(request.method!=='POST') return json({error:'Use JSON-RPC POST /mcp.'},405,{Allow:'POST'});
    if(Number(request.headers.get('content-length')||0)>65536) return json({error:'Request too large.'},413);
    let msg;
    try {const text=await request.text();if(text.length>65536)return json({error:'Request too large.'},413);msg=JSON.parse(text);}catch{return fault(null,-32700,'Invalid JSON.');}
    if(!msg||Array.isArray(msg)||msg.jsonrpc!=='2.0'||typeof msg.method!=='string') return fault(msg?.id??null,-32600,'Invalid JSON-RPC request.');
    const id=msg.id??null;const params=msg.params??{};let result;
    if(msg.method==='notifications/initialized'||msg.method==='notifications/cancelled')return new Response(null,{status:204});
    if(msg.method==='server/discover')result={supportedVersions:SUPPORTED,capabilities:{tools:{}},serverInfo:{name:'radu-luca-victor-cv',version:'1.0.0'}};
    else if(msg.method==='initialize')result={protocolVersion:SUPPORTED.includes(params.protocolVersion)?params.protocolVersion:'2025-03-26',capabilities:{tools:{}},serverInfo:{name:'radu-luca-victor-cv',version:'1.0.0'}};
    else if(msg.method==='ping')result={};
    else if(msg.method==='tools/list')result={tools:TOOLS};
    else if(msg.method==='tools/call') {
      try {const data=execute(params.name,params.arguments??{});result={content:[{type:'text',text:JSON.stringify(data)}],structuredContent:data,isError:false};}
      catch(error){result={content:[{type:'text',text:error.message}],isError:true};}
    } else return fault(id,-32601,'Method not found.');
    if(msg.id===undefined)return new Response(null,{status:204});
    return json({jsonrpc:'2.0',id,result});
  }
  return {async fetch(request) {
    const url=new URL(request.url);
    if(url.pathname==='/mcp'||url.pathname==='/mcp/')return rpc(request);
    if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
    // Consolidate public page aliases without changing the MCP endpoint or query attribution.
    let decodedPath;try{decodedPath=decodeURIComponent(url.pathname);}catch{return new Response('Invalid path',{status:400});}
    let canonicalPath=['/index','/index.html'].includes(decodedPath)?'/':['/ro','/ro/'].includes(decodedPath)?'/ro.html':url.pathname;
    // Editorial pages have one crawlable directory URL; direct files are aliases.
    if(decodedPath.endsWith('/index.html')&&decodedPath!=='/index.html'&&assets[decodedPath])canonicalPath=decodedPath.slice(0,-10);
    else if(!decodedPath.endsWith('/')&&assets[decodedPath+'/index.html'])canonicalPath=decodedPath+'/';
    const canonicalHost=url.hostname==='www.radulucavictor.ro'?'radulucavictor.ro':url.hostname;
    if(canonicalPath!==url.pathname||canonicalHost!==url.hostname){
      const destination=new URL(url);destination.hostname=canonicalHost;destination.pathname=canonicalPath;
      return new Response(null,{status:308,headers:{Location:destination.href,'Cache-Control':'public, max-age=3600'}});
    }
    let path=decodedPath;
    if(path==='/'||path==='/index')path='/index.html';
    if(path==='/ro'||path==='/ro/')path='/ro.html';
    if(path.endsWith('/')&&assets[path+'index.html'])path+='index.html';
    const asset=assets[path];
    if(!asset)return new Response('Not found',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    const headers={'Content-Type':asset.type,'X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=0, must-revalidate'};
    if(['/assets/Radu_Luca_Victor_CV.pdf','/assets/Radu_Luca_Victor_Recruiter_CV.pdf'].includes(path)) {
      headers['Content-Disposition']='attachment; filename="'+path.split('/').pop()+'"';
      headers['X-Robots-Tag']='noindex, nofollow, noarchive, nosnippet';
    }
    if(request.method==='HEAD')return new Response(null,{headers});
    const data=asset.encoding==='base64'?Uint8Array.from(atob(asset.body),c=>c.charCodeAt(0)):asset.body;
    return new Response(data,{headers});
  }};
}
