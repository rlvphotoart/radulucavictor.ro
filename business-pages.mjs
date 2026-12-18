// Client-facing "For businesses" page and its form confirmation page (EN + RO). Static HTML, no client-side code.
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {businessContent} from './business-content.mjs';
import {e,editorialRoutes,siteHeader,siteFooter,headCommon,documents,businessModified} from './editorial-pages.mjs';
const formAction='https://formsubmit.co/contact@radulucavictor.ro';
const link=url=>{if(!/^https:\/\//.test(url)&&!/^\/(?!\/)/.test(url))throw Error('Invalid business URL '+url);return `<a href="${e(url)}"${url.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':''}${url.endsWith('.pdf')?' download':''}>`;};
const write=async(root,path,html)=>{const dir=join(root,path.slice(1));await mkdir(dir,{recursive:true});await writeFile(join(dir,'index.html'),html);};

function businessPage(locale,origin){
 const c=businessContent[locale],r=editorialRoutes[locale],ro=locale==='ro',url=origin+r.business;
 const offers=c.offers.map(o=>`<li class="offer"><h3 class="offer-who">${e(o.who)}</h3><p class="offer-what">${e(o.what)}</p><div class="offer-proof"><strong>${e(o.proof)}</strong><span>${e(o.status)}</span><span class="offer-links">${o.links.map(l=>`${link(l.url)}${e(l.label)}${l.url.startsWith('https:')?' ↗':''}</a>`).join('')}</span></div></li>`).join('');
 const steps=c.steps.map(s=>`<li><h3>${e(s.title)}</h3><p>${e(s.text)}</p></li>`).join('');
 const opt=(list)=>list.map(x=>`<option>${e(x)}</option>`).join('');
 const f=c.fields;
 const form=`<form class="brief-form" action="${formAction}" method="POST" accept-charset="UTF-8">
<input type="hidden" name="_subject" value="${e(c.subject)}"><input type="hidden" name="_next" value="${origin+r.sent}"><input type="hidden" name="_template" value="table"><input type="hidden" name="_language" value="${locale}">
<p class="brief-trap" aria-hidden="true"><label>Leave empty<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></p>
<div class="brief-row"><label for="bf-name">${e(f.name)}</label><input id="bf-name" name="name" type="text" autocomplete="name" required maxlength="120"></div>
<div class="brief-row"><label for="bf-email">${e(f.email)}</label><input id="bf-email" name="email" type="email" autocomplete="email" required maxlength="160"></div>
<div class="brief-row"><label for="bf-company">${e(f.company)} <small>${e(f.companyHint)}</small></label><input id="bf-company" name="company" type="text" autocomplete="organization" maxlength="160"></div>
<div class="brief-row"><label for="bf-type">${e(f.type)}</label><select id="bf-type" name="project_type" required>${opt(c.types)}</select></div>
<div class="brief-row"><label for="bf-budget">${e(f.budget)}</label><select id="bf-budget" name="budget" required>${opt(c.budgets)}</select></div>
<div class="brief-row brief-wide"><label for="bf-message">${e(f.message)}</label><p class="brief-hint" id="bf-message-hint">${e(f.messageHint)}</p><textarea id="bf-message" name="message" rows="6" required maxlength="4000" aria-describedby="bf-message-hint"></textarea></div>
<div class="brief-submit brief-wide"><button class="btn btn-primary" type="submit">${e(c.submit)}</button><p class="brief-privacy">${e(c.privacy)}</p></div>
</form>`;
 const graph=[{'@type':'WebSite','@id':origin+'/#website',url:origin,name:'Radu Luca Victor',inLanguage:['en','ro']},{'@type':'Person','@id':origin+'/#person',name:'Radu Luca Victor',url:origin,image:origin+'/assets/portrait-960.webp',sameAs:['https://www.linkedin.com/in/rlvphotoart/','https://github.com/rlvphotoart']},{'@type':'WebPage','@id':url+'#page',url,name:c.title+' | Radu Luca Victor',description:c.description,inLanguage:locale,dateModified:businessModified,isPartOf:{'@id':origin+'/#website'},about:{'@id':origin+'/#person'}}];
 return `<!doctype html><html lang="${locale}"><head>${headCommon({origin,url,title:c.title+' | Radu Luca Victor',description:c.description,locale,enUrl:origin+editorialRoutes.en.business,roUrl:origin+editorialRoutes.ro.business})}<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')}</script></head><body>${siteHeader(locale,{current:'business',enPath:editorialRoutes.en.business,roPath:editorialRoutes.ro.business})}<main id="content" class="business">
<section class="biz-hero"><div class="wrap"><p class="eyebrow">${e(c.eyebrow)}</p><h1>${e(c.headline)}</h1><p class="intro">${e(c.intro)}</p><div class="actions"><a class="btn btn-primary" href="#brief">${e(c.ctaPrimary)}</a><a class="btn btn-outline" href="${r.projects}">${e(c.ctaSecondary)}</a></div></div></section>
<section class="section biz-offers" id="offers"><div class="wrap"><div class="section-head"><h2>${e(c.offersTitle)}</h2><p>${e(c.offersIntro)}</p></div><div class="offer-head" aria-hidden="true"><span>${e(c.forLabel)}</span><span>${e(c.getLabel)}</span><span>${e(c.proofLabel)}</span></div><ul class="offer-list">${offers}</ul></div></section>
<section class="section biz-steps" id="process"><div class="wrap"><div class="section-head"><h2>${e(c.stepsTitle)}</h2></div><ol class="step-list">${steps}</ol></div></section>
<section class="section biz-brief" id="brief"><div class="wrap brief-sheet"><div class="brief-intro"><h2>${e(c.formTitle)}</h2><p>${e(c.formIntro)}</p><p class="brief-alt">${e(c.altContact)} <a href="${documents.email}">contact@radulucavictor.ro</a></p></div>${form}</div></section>
</main>${siteFooter(locale,{title:c.footerTitle,text:c.footerText})}</body></html>`;
}

function sentPage(locale,origin){
 const c=businessContent[locale],r=editorialRoutes[locale];
 const head=headCommon({origin,url:origin+r.sent,title:c.sentTitle+' | Radu Luca Victor',description:c.description,locale,enUrl:origin+editorialRoutes.en.sent,roUrl:origin+editorialRoutes.ro.sent}).replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="robots" content="noindex">');
 return `<!doctype html><html lang="${locale}"><head>${head}</head><body>${siteHeader(locale,{current:'business',enPath:editorialRoutes.en.sent,roPath:editorialRoutes.ro.sent})}<main id="content" class="business"><section class="biz-hero biz-sent"><div class="wrap"><h1>${e(c.sentTitle)}</h1><p class="intro">${e(c.sentText)}</p><div class="actions"><a class="btn btn-primary" href="${r.projects}">${e(businessContent[locale].ctaSecondary)}</a><a class="btn btn-outline" href="${r.business}">${e(c.sentBack)}</a></div></div></section></main>${siteFooter(locale,{title:c.footerTitle,text:c.footerText})}</body></html>`;
}

export async function buildBusinessPages(data,publicRoot){
 const origin=data.deployment.customDomain;
 for(const locale of ['en','ro']){const r=editorialRoutes[locale];await write(publicRoot,r.business,businessPage(locale,origin));await write(publicRoot,r.sent,sentPage(locale,origin));}
 return 4;
}
