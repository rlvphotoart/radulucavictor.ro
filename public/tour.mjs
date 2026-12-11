import {setupDetails} from './public/details.mjs';
// Eight-scene CV presentation. Semantic text stays intact while a shared 3D crew assembles its parts.
const root=document.documentElement;
const initialReadMode=new URL(location.href).searchParams.get('view')==='read';
const source=document.querySelector('#cv-source');
const stage=document.querySelector('.tour-stage');
const layer=document.querySelector('.worker-layer');
const controls=document.querySelector('.tour-controls');
const readToggle=document.querySelector('.read-toggle');
const labels=JSON.parse(document.querySelector('#tour-labels').textContent);
const phaseLabel=document.querySelector('.phase-label');
const count=document.querySelector('.scene-count');
const pauseButton=document.querySelector('.pause');
const progress=document.querySelector('.tour-progress');
const progressFill=progress.firstElementChild;
const chooser=document.querySelector('.scene-select');
const motionButton=document.querySelector('.motion-toggle');
const speedButton=document.querySelector('.tour-speed');
const announcement=document.querySelector('.scene-announcement');
// Keep the native scene selector and existing handlers; present them as a compact player.
const controlIcon=(name)=>{
  const shapes={previous:'<path d="m14 6-6 6 6 6"/>',next:'<path d="m10 6 6 6-6 6"/>',play:'<path d="m9 5 11 7-11 7Z"/>',pause:'<path d="M9 5v14M15 5v14"/>',motion:'<path d="M4 8c3-6 5 6 8 0s5 6 8 0M4 16c3-6 5 6 8 0s5 6 8 0"/>'};
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
};
document.querySelector('.previous').innerHTML=controlIcon('previous');
document.querySelector('.next').innerHTML=controlIcon('next');
motionButton.innerHTML=controlIcon('motion');
motionButton.title=motionButton.getAttribute('aria-label');
speedButton.title=labels.speed;
controls.querySelector('.tour-caption').insertBefore(chooser,count);
function updatePlaybackButton(){
  pauseButton.innerHTML=controlIcon(paused?'play':'pause')+`<span>${paused?labels.play:labels.pause}</span>`;
  pauseButton.setAttribute('aria-label',paused?labels.play:labels.pause);
  pauseButton.title=paused?labels.play:labels.pause;
}

const media=matchMedia('(prefers-reduced-motion: reduce)');
const originals=[...document.querySelector('#tour-summary').content.querySelectorAll('.cv-scene')];
let manualReduced=false;
try{manualReduced=localStorage.getItem('rlv-motion')==='reduce';}catch{}
let reduced=manualReduced||media.matches;
let pages=[],index=0,current=null,nodes=[],jobs=[],phase='build',elapsed=0,duration=1,holdTime=10000;
let paused=reduced,reader=false,raf=0,last=0,rate=1,targetIndex=null,resizeTimer=0,resizePending=false,started=false;
const playbackRates=[.5,.75,1,1.5,2,3];
try{const savedRate=Number(localStorage.getItem('rlv-tour-speed'));if(playbackRates.includes(savedRate))rate=savedRate;}catch{}
function showPlaybackRate(){speedButton.textContent=rate+'×';speedButton.setAttribute('aria-label',labels.speed+': '+rate+'×');}
showPlaybackRate();
const builders=['#b4d0ae','#e6be83','#a9c9db','#d6b2a7','#c2bbdf','#cbd9a5'].map((color,i)=>{
  const actor=makeBuilder(color,i);actor.element.hidden=true;layer.append(actor.element);
  const outline=document.createElement('div');outline.className='work-outline';outline.hidden=true;
  const label=document.createElement('span');label.className='work-label';outline.append(label);layer.append(outline);
  return {...actor,outline,label,x:0,y:0,lastActive:-Infinity};
});
function setPaused(value){
  paused=value;root.dataset.tourPaused=String(value);updatePlaybackButton();
  pauseButton.setAttribute('aria-pressed',String(value));renderBuilders(0);last=0;if(!value)wake();
}
function fit(scene){
  const layout=scene.querySelector('.scene-layout');
  return layout.scrollHeight<=scene.clientHeight-parseFloat(getComputedStyle(scene).paddingTop)-parseFloat(getComputedStyle(scene).paddingBottom)+2;
}
function template(original){
  const scene=original.cloneNode(true);scene.removeAttribute('id');scene.dataset.sourceId=original.id;scene.classList.add('current-scene');
  scene.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));return scene;
}
function paginate(){
  const oldId=current?.dataset.sourceId||originals[0].id;
  stage.replaceChildren();pages=[];
  for(const original of originals){
    const page=template(original);page.classList.remove('current-scene');page.inert=true;
    page.dataset.part='0';page.dataset.parts='1';stage.append(page);pages.push(page);
    if(!fit(page))page.classList.add('compact-scene');
  }
  chooser.replaceChildren();
  for(const [i,page] of pages.entries()){
    const option=document.createElement('option');option.value=String(i);option.textContent=`${i+1} · ${page.dataset.title}`;chooser.append(option);
  }
  index=Math.max(0,pages.findIndex(p=>p.dataset.sourceId===oldId));current=null;
}
function labelPhase(){
  phaseLabel.textContent=phase==='build'?labels.building:phase==='erase'?labels.erasing:labels.reading;
  controls.dataset.phase=phase;root.dataset.tourPhase=phase;
}
// Frames are decorative siblings of the live content. Only the leaf content is masked.
const assemblyStyle=document.createElement('style');assemblyStyle.textContent=`
.summary-scene.assembling .scene-body,.summary-scene.dismantling .scene-body,.summary-scene.assembling .scene-art,.summary-scene.dismantling .scene-art{outline:0!important;background:transparent!important;box-shadow:none!important}
.assembly-card.is-shell-masked{background:transparent!important;border-color:transparent!important;box-shadow:none!important}
.assembly-card.is-shell-masked::before,.assembly-card.is-shell-masked::after{opacity:0!important}
.assembly-frame{position:absolute;pointer-events:none;border:1px solid #b4d0ae78;border-radius:4px;background:linear-gradient(120deg,#b4d0ae0a,#b4d0ae02);box-shadow:0 5px 15px #0001;transform-origin:center;z-index:0;will-change:transform,opacity}
.assembly-frame::before,.assembly-frame::after{content:'';position:absolute;width:4px;height:4px;background:#b4d0ae;transition:box-shadow .12s}
.assembly-frame::before{left:-2px;top:-2px}.assembly-frame::after{right:-2px;bottom:-2px}
.assembly-frame[data-step=fasten]::before,.assembly-frame[data-step=fasten]::after{box-shadow:0 0 0 4px #b4d0ae20,0 0 16px #b4d0ae70}
.assembly-frame[data-step=align]{border-style:dashed}
.assembly-frame[data-dismantle=true]{border-color:#e6be8378}.assembly-frame[data-dismantle=true]::before,.assembly-frame[data-dismantle=true]::after{background:#e6be83}
`;document.head.append(assemblyStyle);
const svgNS='http://www.w3.org/2000/svg';
const clipSvg=document.createElementNS(svgNS,'svg');clipSvg.setAttribute('width','0');clipSvg.setAttribute('height','0');clipSvg.setAttribute('aria-hidden','true');clipSvg.style.cssText='position:absolute;overflow:hidden;pointer-events:none';
const clipDefs=document.createElementNS(svgNS,'defs');clipSvg.append(clipDefs);document.body.append(clipSvg);
let parts=[],shells=[],clipSerial=0;
const crewSize=()=>innerWidth<=700?4:6;
function clearAssembly(){
  for(const shell of shells){shell.overlay.remove();shell.el.classList.remove('is-shell-masked','assembly-card');}
  shells=[];clipDefs.replaceChildren();parts=[];
}
function leaves(elements){return [...new Set(elements)].filter(el=>el&&el.getBoundingClientRect().height>0).filter((el,_,all)=>!all.some(other=>other!==el&&other.contains(el)));}
function collectParts(){
  clearAssembly();
  const chosen=[];
  const add=(el,shell=null,kind='text')=>{if(el&&!chosen.some(p=>p.el===el))chosen.push({el,shell,kind});};
  const heading=current.querySelector('.scene-heading');
  if(heading&&heading.getBoundingClientRect().height)leaves([...heading.children]).forEach(el=>add(el));
  const cards=[...current.querySelectorAll('.entry-button,.download-button')];
  for(const card of cards){
    const overlay=document.createElement('div');overlay.className='assembly-frame';overlay.hidden=true;layer.append(overlay);
    card.classList.add('assembly-card');const shell={el:card,overlay,children:[]};shells.push(shell);
    let cardParts=leaves([...card.querySelectorAll('.entry-eyebrow,.entry-title,.entry-description,.entry-meta,.entry-arrow,.company-period,.position-row,.card-hint,.cta-label,.cta-arrow')]);
    if(!cardParts.length)cardParts=leaves([...card.children]);
    if(!cardParts.length)cardParts=[card];
    for(const el of cardParts){add(el,shell);shell.children.push(el);}
  }
  for(const el of current.querySelectorAll('.summary-contact-links>a,.download-note'))add(el);
  // The identity's wording and layout stay unchanged; its name lines and role are installed independently.
  if(current.classList.contains('hero-scene')){
    for(const el of current.querySelectorAll('.hero-first,.hero-last,.hero-role,.hero-context'))add(el);
  }
  for(const piece of current.querySelectorAll('.scene-body>.piece,.scene-body>.ai-directions-note')){
    if(cards.some(card=>piece.contains(card))||chosen.some(p=>piece.contains(p.el)))continue;
    const direct=leaves([...piece.children]);
    if(direct.length)direct.forEach(el=>add(el,null,el.matches('img')?'media':'text'));else add(piece);
  }
  const art=current.querySelector('.scene-art');
  if(art){
    const overlay=document.createElement('div');overlay.className='assembly-frame';overlay.hidden=true;layer.append(overlay);
    art.classList.add('assembly-card');const shell={el:art,overlay,children:[]};shells.push(shell);
    for(const el of art.children){add(el,shell,el.tagName==='IMG'?'media':'text');shell.children.push(el);}
  }
  // Guard against new markup accidentally selecting both a parent and its descendant.
  parts=chosen.filter(part=>!chosen.some(other=>other!==part&&other.el.contains(part.el)));
  nodes=parts.map(part=>part.el);
}
function measuredWords(el,rect){
  const words=[];const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  for(let text=walker.nextNode();text;text=walker.nextNode()){
    for(const match of text.textContent.matchAll(/\S+\s*/g)){
      const range=document.createRange();range.setStart(text,match.index);range.setEnd(text,match.index+match[0].length);
      const fragments=[...range.getClientRects()].filter(r=>r.width&&r.height).map(r=>({x:r.left-rect.left-1,y:r.top-rect.top-2,width:r.width+2,height:r.height+4}));
      if(fragments.length)words.push(fragments);range.detach();
    }
  }
  return words;
}
function prepareClip(part){
  const rect=part.rect;part.words=measuredWords(part.el,rect);
  if(!part.words.length)return;
  const path=document.createElementNS(svgNS,'clipPath');path.id='crew-text-'+(++clipSerial);path.setAttribute('clipPathUnits','userSpaceOnUse');
  part.clipRects=[];
  for(const [wordIndex,fragments] of part.words.entries())for(const fragment of fragments){
    const shape=document.createElementNS(svgNS,'rect');shape.setAttribute('x',String(fragment.x));shape.setAttribute('y',String(fragment.y));shape.setAttribute('width','0');shape.setAttribute('height',String(fragment.height));path.append(shape);part.clipRects.push({shape,wordIndex,...fragment});
  }
  clipDefs.append(path);part.clipId=path.id;
}
function scheduleJobs(erase=false){
  for(const part of parts){part.el.style.removeProperty('transform');part.el.style.removeProperty('clip-path');part.el.style.removeProperty('opacity');part.rect=part.el.getBoundingClientRect();if(part.kind==='text'&&!part.clipId)prepareClip(part);}
  for(const shell of shells){shell.rect=shell.el.getBoundingClientRect();shell.el.classList.add('is-shell-masked');shell.overlay.dataset.dismantle=String(erase);shell.overlay.hidden=!erase;if(erase){const r=shell.rect;shell.overlay.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;opacity:1`;}}
  const available=Array(crewSize()).fill(0);jobs=[];
  function assign(task,dependency=0){
    let worker=0;for(let i=1;i<available.length;i++)if(Math.max(available[i],dependency)<Math.max(available[worker],dependency))worker=i;
    task.worker=worker;task.start=Math.max(available[worker],dependency);task.end=task.start+task.length;available[worker]=task.end+28;jobs.push(task);return task;
  }
  if(!erase){
    const shellEnds=new Map();for(const shell of shells){const task=assign({kind:'frame',shell,rect:shell.rect,length:650});shellEnds.set(shell,task.end);}
    const length=parts.length>30?160:parts.length>18?200:300;
    for(const part of parts)assign({kind:part.kind,part,el:part.el,rect:part.rect,length:part.kind==='media'?430:length},part.shell?shellEnds.get(part.shell)+30:0);
  }else{
    const shellEnds=new Map();for(const part of [...parts].reverse()){
      const task=assign({kind:part.kind,part,el:part.el,rect:part.rect,length:part.kind==='media'?260:140});
      if(part.shell)shellEnds.set(part.shell,Math.max(shellEnds.get(part.shell)||0,task.end));
    }
    for(const shell of [...shells].reverse())assign({kind:'frame',shell,rect:shell.rect,length:280},shellEnds.get(shell)||0);
  }
  duration=Math.max(1,...jobs.map(j=>j.end))+100;
  stage.dataset.buildJobs=String(jobs.length);stage.dataset.activeWorkers=String(crewSize());stage.dataset.phaseDuration=String(Math.round(duration));
  for(const b of builders){b.element.hidden=true;b.outline.hidden=true;}
  current.classList.toggle('assembling',!erase);current.classList.toggle('dismantling',erase);
}
function revealAll(){
  for(const el of nodes){el.classList.remove('is-hidden-piece');el.style.removeProperty('clip-path');el.style.removeProperty('opacity');el.style.removeProperty('transform');}
  for(const shell of shells){shell.overlay.hidden=true;shell.el.classList.remove('is-shell-masked');}
  current?.classList.remove('assembling','dismantling');
}
function pauseForDetails(){
  if(current){revealAll();phase='hold';elapsed=0;targetIndex=null;labelPhase();}
  for(const b of builders)b.element.hidden=true;
  setPaused(true);
}
const detailController=setupDetails({onOpen:({id})=>{pauseForDetails();writeRoute('detail='+encodeURIComponent(id));},onClose:({id,reason,trigger})=>{
  if(reason!=='route')writeRoute(current?.dataset.sourceId||'inceput');
  if(resizePending&&!reader){resizePending=false;cancelAnimationFrame(raf);raf=0;paginate();enter(index,false);setPaused(true);current?.querySelector('[data-detail="'+CSS.escape(trigger?.dataset.detail||id)+'"]')?.focus({preventScroll:true});}
}});
function writeRoute(hash){if(location.hash.slice(1)!==hash)history.replaceState(null,'','#'+hash);}
function detailRoute(){const match=location.hash.match(/^#detail=(.+)$/);if(!match)return null;try{return decodeURIComponent(match[1]);}catch{return null;}}
function openRoutedDetail(id){
  const pageIndex=pages.findIndex(page=>page.querySelector('[data-detail="'+CSS.escape(id)+'"]'));
  if(pageIndex<0)return false;
  if(reader)readerMode(false);
  setPaused(true);enter(pageIndex,false);
  return detailController.open(id,current.querySelector('[data-detail="'+CSS.escape(id)+'"]'));
}

function enter(next,animate=true){
  for(const p of pages){p.classList.remove('current-scene');p.inert=true;}
  index=(next+pages.length)%pages.length;current=pages[index];current.classList.add('current-scene');current.inert=false;
  stage.dataset.index=String(index);stage.dataset.sourceId=current.dataset.sourceId;
  count.textContent=`${String(index+1).padStart(2,'0')} / ${String(pages.length).padStart(2,'0')}`;chooser.value=String(index);
  collectParts();
  for(const el of nodes){el.classList.add('is-hidden-piece');el.style.removeProperty('clip-path');}
  holdTime=Number(current.dataset.hold||10)*1000;
  phase=animate&&!reduced?'build':'hold';elapsed=0;targetIndex=null;labelPhase();
  if(phase==='build')scheduleJobs();else{revealAll();duration=holdTime;for(const b of builders){b.element.hidden=true;b.outline.hidden=true;}}
  announcement.textContent=`${current.dataset.group}: ${current.dataset.title}. ${index+1} / ${pages.length}`;
  renderBuilders(0);last=0;wake();
}
function erase(next){
  if(!current)return;
  if(reduced){enter(next,false);return;}
  revealAll();phase='erase';elapsed=0;targetIndex=(next+pages.length)%pages.length;labelPhase();scheduleJobs(true);last=0;wake();
}
function navigate(delta){
  const next=(index+delta+pages.length)%pages.length;
  // Navigation always works, including while the presentation is paused.
  enter(next,!paused&&!reduced);
}
function drawWork(){
  const active=new Set();const eraseMode=phase==='erase';
  for(const job of jobs){
    if(elapsed<job.start)continue;
    const p=Math.min(1,Math.max(0,(elapsed-job.start)/job.length));const reveal=eraseMode?1-p:p;const eased=1-Math.pow(1-p,3);const r=job.rect;
    let toolX=r.left+r.width*reveal,toolY=r.top+r.height*.7,pose=eraseMode?'erase':'build';
    if(job.kind==='frame'){
      const {shell}=job,side=job.worker%2===0?-1:1;
      const carrying=eraseMode?p>.46:p<.5,aligning=!eraseMode&&p>=.5&&p<.72;
      const travel=eraseMode?Math.max(0,(p-.46)/.54):1-Math.min(1,p/.5);
      const settled=1-Math.pow(1-travel,2),offset=side*Math.min(125,r.width*.28)*settled,lift=-20*settled;
      shell.overlay.dataset.step=carrying?'carry':aligning?'align':'fasten';
      shell.overlay.hidden=p===1;
      shell.overlay.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;transform:translate3d(${offset}px,${lift}px,0) rotate(${side*settled*2}deg);opacity:${Math.min(1,reveal*8)}`;
      if(p===1&&!eraseMode)shell.el.classList.remove('is-shell-masked');
      const corner=eraseMode?p<.23:p>.86;
      toolX=r.left+offset+(corner?r.width:0);toolY=(corner?r.bottom:r.top)+lift;
      pose=carrying?'carry':aligning?'align':eraseMode?'erase':'fasten';
    }else{
      const {part,el}=job;el.classList.remove('is-hidden-piece');
      if(job.kind==='text'&&part.clipId){
        el.style.clipPath=`url("#${part.clipId}")`;const words=part.words.length*reveal;
        for(const fragment of part.clipRects)fragment.shape.setAttribute('width',String(fragment.width*Math.max(0,Math.min(1,words-fragment.wordIndex))));
        const word=part.words[Math.min(part.words.length-1,Math.max(0,Math.floor(words)))];const fragment=word?.[0];
        if(fragment){toolX=r.left+fragment.x+fragment.width*Math.max(0,Math.min(1,words-Math.floor(words)));toolY=r.top+fragment.y+fragment.height;}
      }else{
        el.style.clipPath=`inset(0 ${100-reveal*100}% 0 0)`;el.style.opacity=String(Math.min(1,reveal*5));
        const offset=(job.worker%2===0?-22:22)*(eraseMode?eased:1-eased);el.style.transform=`translate3d(${offset}px,${-8*(eraseMode?eased:1-eased)}px,0)`;pose=p<.6?'carry':'build';
      }
      if(p===1){if(eraseMode)el.classList.add('is-hidden-piece');else{el.style.removeProperty('clip-path');el.style.removeProperty('opacity');el.style.removeProperty('transform');}}
    }
    if(p===1)continue;
    const b=builders[job.worker];active.add(job.worker);b.lastActive=elapsed;
    b.x=Math.max(-100,Math.min(innerWidth+100,toolX));b.y=Math.min(innerHeight-95,Math.max(135,toolY+40));
    b.element.hidden=reduced;b.move(b.x,b.y,job.worker%2===0?'right':'left');b.setPose(pose);b.outline.hidden=true;
  }
  builders.forEach((b,i)=>{if(!active.has(i)){b.outline.hidden=true;b.setPose('idle');if(i>=crewSize()||reduced)b.element.hidden=true;}});
}
function parkWorkers(dt){
  for(const [i,b] of builders.entries()){
    b.outline.hidden=true;
    if(reduced||i>=crewSize()||elapsed>750){b.element.hidden=true;continue;}
    if(b.element.hidden)continue;
    const x=i%2===0?-120:innerWidth+120;const blend=1-Math.pow(.84,dt/16);b.x+=(x-b.x)*blend;b.move(b.x,b.y);b.setPose('walk');
  }
}
function wake(){if(!raf&&started&&!reader&&!paused&&!document.hidden)raf=requestAnimationFrame(tick);}
function tick(now){
  raf=0;if(reader||paused||document.hidden)return;
  const dt=last?Math.min(50,now-last):16;last=now;elapsed+=dt*rate;
  if(phase==='hold')parkWorkers(dt);else drawWork();
  renderBuilders(dt*rate);
  const completion=Math.min(1,elapsed/(phase==='hold'?holdTime:duration));progressFill.style.transform=`scaleX(${completion})`;
  progress.setAttribute('aria-valuenow',String(Math.round(completion*100)));
  if(completion>=1){
    if(phase==='build'){revealAll();phase='hold';elapsed=0;duration=holdTime;labelPhase();}
    else if(phase==='hold'){erase(index+1);}
    else{enter(targetIndex??index+1);}
  }
  wake();
}
function readerMode(value){
  const viewUrl=new URL(location.href);if(value)viewUrl.searchParams.set('view','read');else viewUrl.searchParams.delete('view');history.replaceState(null,'',viewUrl);
  readToggle.href=value?'?':'?view=read';
  if(!value&&!reduced)initializeBuilders();
  reader=value;cancelAnimationFrame(raf);raf=0;last=0;
  root.classList.toggle('tour-active',!value);root.classList.toggle('read-mode',value);
  source.hidden=!value;stage.hidden=value;layer.hidden=value;controls.hidden=value;
  readToggle.textContent=value?labels.resume:labels.read;
  if(value){const id=current?.dataset.readerId||current?.dataset.sourceId;source.querySelector('#'+CSS.escape(id||'inceput'))?.scrollIntoView({behavior:'instant'});}
  else{scrollTo(0,0);paginate();enter(index,false);wake();}
}
function updateMotion(){
  reduced=manualReduced||media.matches;root.dataset.reduced=String(reduced);motionButton.setAttribute('aria-pressed',String(reduced));
  motionButton.disabled=media.matches;
  if(!reduced&&!reader&&started)initializeBuilders();
  if(reduced){setPaused(true);if(current){revealAll();phase='hold';elapsed=0;labelPhase();}}
  builders.forEach(b=>{b.element.hidden=reduced;b.outline.hidden=true;});
}
function togglePlayback(){if(!paused&&phase!=='hold'){revealAll();phase='hold';elapsed=0;targetIndex=null;labelPhase();for(const b of builders)b.element.hidden=true;}setPaused(!paused);}
pauseButton.addEventListener('click',togglePlayback);
document.querySelector('.previous').addEventListener('click',()=>navigate(-1));
document.querySelector('.next').addEventListener('click',()=>navigate(1));
chooser.addEventListener('change',()=>{enter(Number(chooser.value),!paused&&!reduced);});
speedButton.addEventListener('click',()=>{rate=playbackRates[(playbackRates.indexOf(rate)+1)%playbackRates.length];showPlaybackRate();try{localStorage.setItem('rlv-tour-speed',String(rate));}catch{}});
readToggle.addEventListener('click',event=>{event.preventDefault();readerMode(!reader);});
motionButton.addEventListener('click',()=>{manualReduced=!manualReduced;try{localStorage.setItem('rlv-motion',manualReduced?'reduce':'auto');}catch{}updateMotion();if(!reduced){setPaused(false);enter(index);}});
media.addEventListener('change',updateMotion);
document.querySelector('.brand').addEventListener('click',e=>{if(started&&!reader){e.preventDefault();enter(0,!paused&&!reduced);}});
document.querySelector('.skip-link').addEventListener('click',e=>{if(started){e.preventDefault();readerMode(true);source.tabIndex=-1;source.focus({preventScroll:true});}});
stage.addEventListener('focusin',pauseForDetails);
controls.addEventListener('focusin',e=>{if(e.target===chooser)pauseForDetails();});
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return;
  if(reader||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('select,input,textarea'))return;
  if(e.key==='Escape')pauseForDetails();
  if(e.key==='ArrowRight'){e.preventDefault();navigate(1);}
  if(e.key==='ArrowLeft'){e.preventDefault();navigate(-1);}
  if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();togglePlayback();}
});
document.addEventListener('visibilitychange',()=>{root.dataset.pageHidden=String(document.hidden);cancelAnimationFrame(raf);raf=0;last=0;if(!document.hidden)wake();});
addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(document.querySelector('dialog[open]')){resizePending=true;return;}if(started&&!reader){cancelAnimationFrame(raf);raf=0;paginate();enter(index,false);}},180);},{passive:true});
for(const link of document.querySelectorAll('.language a'))link.addEventListener('click',()=>{if(reader){const url=new URL(link.href);url.searchParams.set('view','read');link.href=url.href;}if(detailRoute()){const url=new URL(link.href);url.hash=location.hash;link.href=url.href;}try{sessionStorage.setItem('rlv-tour-source',current?.dataset.sourceId||'inceput');sessionStorage.setItem('rlv-tour-paused',String(paused));}catch{}});
addEventListener('hashchange',()=>{
  if(!started)return;const id=detailRoute();if(id&&openRoutedDetail(id))return;
  if(detailController.dialog.open)detailController.close('route');
  if(location.hash.startsWith('#detail=')){writeRoute(current?.dataset.sourceId||'inceput');return;}
  const next=pages.findIndex(page=>page.dataset.sourceId===location.hash.slice(1));if(next>=0){setPaused(true);enter(next,false);}
});
async function init(){
  // The complete semantic CV can be read without waiting for optional 3D assets.
  if(initialReadMode){
    reader=true;started=true;root.classList.add('read-mode');source.hidden=false;stage.hidden=true;layer.hidden=true;controls.hidden=true;
    readToggle.textContent=labels.resume;readToggle.href='?';readToggle.hidden=false;setPaused(paused);updateMotion();return;
  }
  // Reduced motion is a network/GPU preference too: do not fetch the optional
  // 1.36 MB crew model or create WebGL until animation is explicitly enabled.
  await document.fonts.ready;
  if(!reduced)await initializeBuilders();
  // Wait for image dimensions, never for third-party network calls.
  await Promise.all([...source.querySelectorAll('img[fetchpriority="high"]')].map(img=>img.decode?.().catch(()=>{})));
  stage.hidden=false;source.hidden=true;root.classList.add('tour-active');
  paginate();started=true;layer.hidden=false;controls.hidden=false;readToggle.hidden=false;
  updateMotion();
  let desired=location.hash.slice(1);try{desired=sessionStorage.getItem('rlv-tour-source')||desired;paused=paused||sessionStorage.getItem('rlv-tour-paused')==='true';sessionStorage.removeItem('rlv-tour-source');sessionStorage.removeItem('rlv-tour-paused');}catch{}
  const found=pages.findIndex(p=>p.dataset.sourceId===desired);if(found>=0)index=found;
  builders.forEach((b,i)=>{b.x=innerWidth/2+(i-1.5)*50;b.y=innerHeight-15;});
  setPaused(paused);enter(index,!paused&&!reduced);
  const directDetail=detailRoute();if(directDetail){if(!openRoutedDetail(directDetail))writeRoute(current?.dataset.sourceId||'inceput');}else if(location.hash.startsWith('#detail='))writeRoute(current?.dataset.sourceId||'inceput');
}
init().catch(error=>{console.error('CV presentation unavailable; displaying the complete CV.',error);root.classList.remove('tour-active');source.hidden=false;stage.hidden=true;controls.hidden=true;layer.hidden=true;});
