// Client-facing "For businesses" page and its form confirmation page (EN + RO). Static HTML, no client-side code.
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {businessContent} from './business-content.mjs';
import {solutionContent} from './solution-content.mjs';
import {e,editorialRoutes,siteHeader,siteFooter,headCommon,documents,businessModified} from './editorial-pages.mjs';
export const solutionPath=(locale,id)=>{const x=solutionContent[locale].find(s=>s.id===id);return editorialRoutes[locale].business+x.slug+'/';};
const pairPath=(locale,id)=>({en:solutionPath('en',id),ro:solutionPath('ro',id)});
const formAction='https://formsubmit.co/contact@radulucavictor.ro';
const link=url=>{if(!/^https:\/\//.test(url)&&!/^\/(?!\/)/.test(url))throw Error('Invalid business URL '+url);return `<a href="${e(url)}"${url.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':''}${url.endsWith('.pdf')?' download':''}>`;};
const write=async(root,path,html)=>{const dir=join(root,path.slice(1));await mkdir(dir,{recursive:true});await writeFile(join(dir,'index.html'),html);};

function projectForm(locale,origin,type){
 const c=businessContent[locale],r=editorialRoutes[locale],f=c.fields;
 const opt=(list,sel=-1)=>list.map((x,i)=>`<option${i===sel?' selected':''}>${e(x)}</option>`).join('');
 return `<form class="brief-form" action="${formAction}" method="POST" accept-charset="UTF-8">
<input type="hidden" name="_subject" value="${e(c.subject)}"><input type="hidden" name="_next" value="${origin+r.sent}"><input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false"><input type="hidden" name="_language" value="${locale}">
<p class="brief-trap" aria-hidden="true"><label>Leave empty<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></p>
<div class="brief-row"><label for="bf-name">${e(f.name)}</label><input id="bf-name" name="name" type="text" autocomplete="name" required maxlength="120"></div>
<div class="brief-row"><label for="bf-email">${e(f.email)}</label><input id="bf-email" name="email" type="email" autocomplete="email" required maxlength="160"></div>
<div class="brief-row"><label for="bf-company">${e(f.company)} <small>${e(f.companyHint)}</small></label><input id="bf-company" name="company" type="text" autocomplete="organization" maxlength="160"></div>
<div class="brief-row"><label for="bf-type">${e(f.type)}</label><select id="bf-type" name="project_type" required>${opt(c.types,type)}</select></div>
<div class="brief-row"><label for="bf-budget">${e(f.budget)}</label><select id="bf-budget" name="budget" required>${opt(c.budgets)}</select></div>
<div class="brief-row brief-wide"><label for="bf-message">${e(f.message)}</label><p class="brief-hint" id="bf-message-hint">${e(f.messageHint)}</p><textarea id="bf-message" name="message" rows="6" required maxlength="4000" aria-describedby="bf-message-hint"></textarea></div>
<div class="brief-submit brief-wide"><button class="btn btn-primary" type="submit">${e(c.submit)}</button><p class="brief-privacy">${e(c.privacy)}</p></div>
</form>`;
}
function briefSection(locale,origin,type){const c=businessContent[locale];return `<section class="section biz-brief" id="brief"><div class="wrap brief-sheet"><div class="brief-intro"><h2>${e(c.formTitle)}</h2><p>${e(c.formIntro)}</p><p class="brief-alt">${e(c.altContact)} <a href="${documents.email}">contact@radulucavictor.ro</a></p></div>${projectForm(locale,origin,type)}</div></section>`;}
function businessPage(locale,origin){
 const c=businessContent[locale],r=editorialRoutes[locale],ro=locale==='ro',url=origin+r.business;
 const offers=c.offers.map(o=>`<li class="offer"><h3 class="offer-who"><a href="${solutionPath(locale,o.solution)}">${e(o.who)}</a></h3><p class="offer-what">${e(o.what)}</p><div class="offer-proof"><strong>${e(o.proof)}</strong><span>${e(o.status)}</span><span class="offer-links"><a href="${solutionPath(locale,o.solution)}">${e(c.solutionLink)}</a>${o.links.map(l=>`${link(l.url)}${e(l.label)}${l.url.startsWith('https:')?' ↗':''}</a>`).join('')}</span></div></li>`).join('');
 const steps=c.steps.map(s=>`<li><h3>${e(s.title)}</h3><p>${e(s.text)}</p></li>`).join('');
 const graph=[{'@type':'WebSite','@id':origin+'/#website',url:origin,name:'Radu Luca Victor',inLanguage:['en','ro']},{'@type':'Person','@id':origin+'/#person',name:'Radu Luca Victor',url:origin,image:origin+'/assets/portrait-960.webp',sameAs:['https://www.linkedin.com/in/rlvphotoart/','https://github.com/rlvphotoart']},{'@type':'WebPage','@id':url+'#page',url,name:c.title+' | Radu Luca Victor',description:c.description,inLanguage:locale,dateModified:businessModified,isPartOf:{'@id':origin+'/#website'},about:{'@id':origin+'/#person'}}];
 return `<!doctype html><html lang="${locale}"><head>${headCommon({origin,url,title:c.title+' | Radu Luca Victor',description:c.description,locale,enUrl:origin+editorialRoutes.en.business,roUrl:origin+editorialRoutes.ro.business})}<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')}</script></head><body>${siteHeader(locale,{current:'business',enPath:editorialRoutes.en.business,roPath:editorialRoutes.ro.business})}<main id="content" class="business">
<section class="biz-hero"><div class="wrap"><p class="eyebrow">${e(c.eyebrow)}</p><h1>${e(c.headline)}</h1><p class="intro">${e(c.intro)}</p><div class="actions"><a class="btn btn-primary" href="#brief">${e(c.ctaPrimary)}</a><a class="btn btn-outline" href="${r.projects}">${e(c.ctaSecondary)}</a></div></div></section>
<div class="wrap"><ul class="contact-sheet">${c.sheet.map(x=>`<li><a href="${solutionPath(locale,x.solution)}"><img src="${e(x.img)}" alt="${e(x.alt)}" width="${x.w}" height="${x.h}" decoding="async"></a><p>${e(x.cap)}</p></li>`).join('')}</ul></div>
<section class="section biz-offers" id="offers"><div class="wrap"><div class="section-head"><h2>${e(c.offersTitle)}</h2><p>${e(c.offersIntro)}</p></div><div class="offer-head" aria-hidden="true"><span>${e(c.forLabel)}</span><span>${e(c.getLabel)}</span><span>${e(c.proofLabel)}</span></div><ul class="offer-list">${offers}</ul></div></section>
<section class="section biz-ideas" id="ideas"><div class="wrap"><div class="section-head"><h2>${e(c.ideasTitle)}</h2><p>${e(c.ideasIntro)}</p></div><ul class="idea-list">${c.ideas.map(i=>`<li><h3>${e(i.idea)}</h3><p>${e(i.basis)}</p>${i.url?`${link(i.url)}${ro?'Sursa':'Source'} ↗</a>`:'<span></span>'}</li>`).join('')}</ul></div></section>
<section class="section biz-steps" id="process"><div class="wrap"><div class="section-head"><h2>${e(c.stepsTitle)}</h2></div><ol class="step-list">${steps}</ol></div></section>
${briefSection(locale,origin,0)}
</main>${siteFooter(locale,{title:c.footerTitle,text:c.footerText})}</body></html>`;
}

function sentPage(locale,origin){
 const c=businessContent[locale],r=editorialRoutes[locale];
 const head=headCommon({origin,url:origin+r.sent,title:c.sentTitle+' | Radu Luca Victor',description:c.description,locale,enUrl:origin+editorialRoutes.en.sent,roUrl:origin+editorialRoutes.ro.sent}).replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="robots" content="noindex">');
 return `<!doctype html><html lang="${locale}"><head>${head}</head><body>${siteHeader(locale,{current:'business',enPath:editorialRoutes.en.sent,roPath:editorialRoutes.ro.sent})}<main id="content" class="business"><section class="biz-hero biz-sent"><div class="wrap"><h1>${e(c.sentTitle)}</h1><p class="intro">${e(c.sentText)}</p><div class="actions"><a class="btn btn-primary" href="${r.projects}">${e(businessContent[locale].ctaSecondary)}</a><a class="btn btn-outline" href="${r.business}">${e(c.sentBack)}</a></div></div></section></main>${siteFooter(locale,{title:c.footerTitle,text:c.footerText})}</body></html>`;
}

function solutionPage(locale,origin,x){
 const c=businessContent[locale],r=editorialRoutes[locale],ro=locale==='ro',path=solutionPath(locale,x.id),url=origin+path,pp=pairPath(locale,x.id);
 const live=x.links.find(l=>l.url.startsWith('https:'));
 const figure=x.image?`<figure class="sol-figure"><img src="${e(x.image)}" alt="${e(x.imageAlt)}" width="${x.imageWidth||1440}" height="${x.imageHeight||960}" loading="lazy" decoding="async"><figcaption>${e(x.caption)}</figcaption></figure>`:'';
 const crumbs=[{name:'Radu Luca Victor',url:origin+r.home},{name:c.crumb,url:origin+r.business},{name:x.who,url}];
 const graph=[{'@type':'WebSite','@id':origin+'/#website',url:origin,name:'Radu Luca Victor',inLanguage:['en','ro']},{'@type':'Person','@id':origin+'/#person',name:'Radu Luca Victor',url:origin,image:origin+'/assets/portrait-960.webp',sameAs:['https://www.linkedin.com/in/rlvphotoart/','https://github.com/rlvphotoart']},{'@type':'Service','@id':url+'#service',name:x.title,description:x.description,provider:{'@id':origin+'/#person'},areaServed:'RO',url},{'@type':'WebPage','@id':url+'#page',url,name:x.title+' | Radu Luca Victor',description:x.description,inLanguage:locale,dateModified:businessModified,isPartOf:{'@id':origin+'/#website'},mainEntity:{'@id':url+'#service'},breadcrumb:{'@id':url+'#breadcrumb'}},{'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:crumbs.map((b,i)=>({'@type':'ListItem',position:i+1,name:b.name,item:b.url}))}];
 return `<!doctype html><html lang="${locale}"><head>${headCommon({origin,url,title:x.title+' | Radu Luca Victor',description:x.description,locale,enUrl:origin+pp.en,roUrl:origin+pp.ro})}<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')}</script></head><body>${siteHeader(locale,{current:'business',enPath:pp.en,roPath:pp.ro})}<main id="content" class="business solution">
<div class="wrap"><nav class="crumbs" aria-label="${ro?'Fir de navigare':'Breadcrumb'}"><ol>${crumbs.map((b,i)=>`<li>${i===crumbs.length-1?`<span aria-current="page">${e(b.name)}</span>`:`<a href="${e(b.url)}">${e(b.name)}</a>`}</li>`).join('')}</ol></nav></div>
<section class="biz-hero sol-hero"><div class="wrap"><p class="eyebrow">${e(x.who)}</p><h1>${e(x.headline)}</h1><p class="intro">${e(x.intro)}</p><div class="actions"><a class="btn btn-primary" href="#brief">${e(c.ctaPrimary)}</a>${live?`<a class="btn btn-outline" href="${e(live.url)}" target="_blank" rel="noopener noreferrer">${e(live.label)} ↗</a>`:''}</div></div></section>
${figure?`<div class="wrap">${figure}</div>`:''}
<section class="section"><div class="wrap split"><div class="section-head"><h2>${e(x.problemTitle)}</h2></div><div class="sol-problem">${x.problem.map(p=>`<p>${e(p)}</p>`).join('')}</div></div></section>
<section class="section"><div class="wrap"><div class="section-head"><h2>${e(x.featuresTitle)}</h2></div><dl class="feature-list">${x.features.map(([t,d])=>`<div><dt>${e(t)}</dt><dd>${e(d)}</dd></div>`).join('')}</dl></div></section>
<section class="section"><div class="wrap sol-run"><div><h2>${e(x.runsTitle)}</h2><ul>${x.runs.map(i=>`<li>${e(i)}</li>`).join('')}</ul></div><aside class="proof-box" aria-label="${e(x.proofTitle)}"><h2>${e(x.proofTitle)}</h2><p class="proof-name">${e(x.proofName)}</p><p>${e(x.proofStatus)}</p><p class="proof-note">${e(x.proofNote)}</p><ul>${x.links.map(l=>`<li>${link(l.url)}${e(l.label)}${l.url.startsWith('https:')?' ↗':''}</a></li>`).join('')}</ul></aside></div></section>
${briefSection(locale,origin,x.formType)}
<div class="wrap"><nav class="related" aria-label="${e(c.crumb)}"><a href="${r.business}">← ${e(c.crumb)}</a><a href="${r.projects}">${e(c.ctaSecondary)} →</a></nav></div>
</main>${siteFooter(locale,{title:c.footerTitle,text:c.footerText})}</body></html>`;
}

export async function buildBusinessPages(data,publicRoot){
 const origin=data.deployment.customDomain;
 for(const locale of ['en','ro']){const r=editorialRoutes[locale];await write(publicRoot,r.business,businessPage(locale,origin));await write(publicRoot,r.sent,sentPage(locale,origin));for(const x of solutionContent[locale])await write(publicRoot,solutionPath(locale,x.id),solutionPage(locale,origin,x));}
 return 4+solutionContent.en.length*2;
}
