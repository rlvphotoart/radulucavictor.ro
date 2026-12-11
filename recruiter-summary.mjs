import {casePath} from './editorial-pages.mjs';
// Eight-section overview. Full factual records remain in the reading view and details.
const companyGroups=c=>{
  const groups=[];
  c.experience.roles.forEach((role,i)=>{let group=groups.find(g=>g.company.toLowerCase()===role.company.toLowerCase());if(!group){group={company:role.company,roles:[],key:'company-'+groups.length};groups.push(group);}group.roles.push({...role,index:i});});
  return groups;
};
const projectDescriptions={
  en:{aura:'ESP32-S3 touchscreen and widgets',neon:'Log analysis and Excel reporting',victor:'Personal projects and workflow platform',duelens:'On-device OCR and deadline reminders',adb:'Android and AAOS diagnostics',validation:'Campaign, fleet and risk visibility',crm:'Operations · CRM workflow integration'},
  ro:{aura:'Ecran ESP32-S3 și widgeturi',neon:'Analiză loguri și rapoarte Excel',victor:'Platformă pentru proiecte și sarcini',duelens:'OCR local și termene documente',adb:'Diagnoză Android și AAOS',validation:'Campanii, flotă și riscuri',crm:'Operațiuni · integrare flux CRM'}
};
const directions={
  en:['AI product delivery','Technical program coordination for AI-enabled products','Prompt engineering and workflow prototyping'],
  ro:['Livrare de produse AI','Coordonare de programe tehnice pentru produse cu AI','Prompt engineering și prototipare de fluxuri']
};
// Evidence narratives summarize existing records; scope is not an invented impact metric.
const caseNotes={
 en:{
  akkodis:[['Challenge','Connected-services validation spans concurrent vehicle programs, engineering teams and offboard systems.'],['My contribution','I coordinate engineering priorities, dependencies, test coverage, anomaly follow-up and milestone reporting; earlier, I executed vehicle and bench tests and investigated defects.'],['Documented scope & outputs','Up to 8 concurrent vehicle programs, 8 engineers coordinated and access readiness across 40+ offboard platforms. Earlier work included approximately 400 tests per three-week cycle and a Wireshark investigation procedure.']],
  neon:[['Problem','Compare reference data with vehicle logs and turn signal investigations into traceable reports.'],['My contribution','I defined the analysis workflow and traceability rules, checked regressions and verified macOS / Windows builds.'],['Result','A Python desktop application for reference-versus-log comparison, signal investigation and Excel report export. The project includes an actual screenshot using a synthetic dataset.']],
  victor:[['Problem','Organize personal projects, tasks, notes and reusable instructions in one workflow.'],['My contribution','I defined the product structure, workflows and acceptance criteria, with AI-assisted implementation.'],['Result','A personal React / TypeScript platform using Cloudflare Worker / D1. Public source and a screenshot are available from an isolated demo workspace.']]
 },
 ro:{
  akkodis:[['Provocare','Validarea serviciilor conectate implică programe de vehicul paralele, echipe de ingineri și sisteme offboard.'],['Contribuția mea','Coordonez prioritățile, dependențele, acoperirea testelor, urmărirea anomaliilor și raportarea la milestone. Anterior am executat teste pe vehicule și bancuri și am investigat defecte.'],['Amploare & livrabile documentate','Până la 8 programe de vehicul în paralel, activitatea a 8 ingineri și acces la peste 40 de platforme offboard. Activitatea anterioară a inclus aproximativ 400 de teste într-un ciclu de trei săptămâni și o procedură de investigație Wireshark.']],
  neon:[['Problemă','Compararea datelor de referință cu logurile de vehicul și transformarea investigațiilor de semnale în rapoarte trasabile.'],['Contribuția mea','Am definit fluxul de analiză și regulile de trasabilitate, am verificat regresiile și buildurile macOS / Windows.'],['Rezultat','Aplicație desktop Python pentru comparații referință-log, investigarea semnalelor și export Excel. Proiectul include o captură reală cu un set de date sintetic.']],
  victor:[['Problemă','Organizarea proiectelor personale, sarcinilor, notelor și instrucțiunilor reutilizabile într-un singur flux.'],['Contribuția mea','Am definit structura produsului, fluxurile și criteriile de acceptare, cu implementare asistată de AI.'],['Rezultat','Platformă personală React / TypeScript cu Cloudflare Worker / D1. Sursa publică și captura de ecran folosesc un spațiu demonstrativ izolat.']]
 }
};
const arrow='<span class="entry-arrow" aria-hidden="true">↗</span>';
export function createRecruiterSummary(c,locale,{scene,piece,link,e}){
  const ro=locale==='ro';
  const t=ro?{
    intro:'Introducere',recent:'Experiență recentă',earlier:'Experiență anterioară',experience:'Experiență profesională',education:'Educație',projects:'Proiecte personale',projectNote:'Produse independente și un proiect operațional',courses:'Acreditări & cursuri',courseNote:'Selectează un curs sau o certificare pentru detalii',skills:'Competențe & expertiză',skillsNote:'6 domenii · experiență și competențe din cursuri',ai:'Direcții profesionale în AI',contact:'Contact',cta:'Să construim ce urmează.',cv:'Descarcă CV-ul complet',pdf:'PDF · engleză',phone:'Numărul de telefon este în CV-ul descărcat.',details:'Deschide detaliile',items:'competențe',period:'08/2023 – prezent'
  }:{intro:'Introduction',recent:'Recent experience',earlier:'Earlier experience',experience:'Work experience',education:'Education',projects:'Personal projects',projectNote:'Independent products and an operations project',courses:'Accreditations & courses',courseNote:'Select a course or certificate for details',skills:'Skills & expertise',skillsNote:'6 domains · experience and assessed course learning',ai:'AI career directions',contact:'Contact',cta:'Let’s build what comes next.',cv:'Download the full CV',pdf:'PDF · English',phone:'My phone number is in the downloaded CV.',details:'Open details',items:'skills',period:'08/2023 – Present'};
  const summary=(id,group,n,title,subtitle,body,classes,hold,art='',readerId=id)=>{
    if(classes.includes('eight-')&&!classes.includes('eight-contact')){
      const split=body.indexOf('<div class="piece ai-directions-note">');
      body='<div class="entry-grid">'+(split>=0?body.slice(0,split):body)+'</div>'+(split>=0?body.slice(split):'');
    }
    return scene(id,group,n,title,subtitle,body,`summary-scene ${classes}`,art).replace('<section ',`<section data-hold="${hold}" data-reader-id="${e(readerId)}" `);
  };
  const button=(id,classes,html,label)=>`<button class="entry-button ${classes}" type="button" data-detail="${e(id)}" aria-label="${e(label||t.details)}">${html}${arrow}</button>`;
  const groups=companyGroups(c);
  const company=g=>piece(button(g.key,'company-card',`<span class="entry-title company-name">${e(g.company)}</span><span class="company-period entry-eyebrow">${e(g.roles.length>1?t.period:g.roles[0].date)}</span><span class="position-list">${g.roles.map(r=>`<span class="position-row"><span class="position-title">${e(r.name)}</span>${g.roles.length>1?`<span class="position-date">${e(r.date)}</span>`:''}</span>`).join('')}</span>`,`${g.company} — ${t.details}`),'company-entry');
  const skillDescriptions=ro?{
    leadership:'Livrare engineering · proiecte · stakeholderi',automotive:'IVI · servicii conectate · sisteme',quality:'Testare · trasabilitate · Agile',digital:'Python · TypeScript · React · API',ai:'Definire soluții AI · evaluare · guvernanță',business:'Operațiuni · antreprenoriat · CRM'
  }:{leadership:'Engineering delivery · projects · stakeholders',automotive:'IVI · connected services · systems',quality:'Testing · traceability · Agile',digital:'Python · TypeScript · React · APIs',ai:'AI scoping · evaluations · governance',business:'Operations · entrepreneurship · CRM'};
  const email=c.contact.links.find(x=>x.url.startsWith('mailto:'));
  const linkedin=c.contact.links.find(x=>x.url.includes('linkedin.com'));
  const github=c.contact.links.find(x=>x.url==='https://github.com/rlvphotoart');
  const contactLinks=[link(c.links.cv,ro?'CV complet · 4 pagini':'Full CV · 4 pages'),linkedin&&link(linkedin.url,'LinkedIn'),github&&link(github.url,'GitHub')].filter(Boolean).join('');
  const closeLine=ro?'Coordonare engineering, validare practică și produse digitale independente.':'Engineering coordination, hands-on validation and independent digital products.';
  const fitLinks=[['skills-leadership',ro?'Coordonare engineering':'Engineering delivery'],['project-victor',ro?'Produse digitale':'Digital products'],['skills-ai',ro?'AI & învățare aplicată':'AI & applied learning']].map(([id,label])=>button(id,'closing-proof',`<span class="entry-title">${e(label)}</span>`,`${label} — ${t.details}`)).join('');
  const roleEmail=email.url+'?subject='+encodeURIComponent(ro?'Oportunitate profesională — Radu Luca Victor':'Role opportunity — Radu Luca Victor');
  return [
    // Identity content deliberately unchanged from the approved six-screen version.
    summary('inceput',t.intro,'01',c.meta.name,'',piece(`<h1><span class="hero-first">${e(c.hero.nameFirst)}</span><span class="hero-last">${e(c.hero.nameMain)}<i>.</i></span></h1>`,'hero-name')+piece(`<p class="hero-role">${e(c.hero.role).replace(/\n/g,'<br>')}</p>`)+piece(`<p class="hero-context">${e(c.hero.context)}</p>`),'hero-scene summary-identity',8,`<img class="portrait" src="assets/portrait-960.webp" alt="${e(c.ui.portraitAlt)}" width="960" height="960" fetchpriority="high"><figcaption>Radu Luca Victor <span>2026</span></figcaption>`),
    summary('experienta',t.experience,'02',t.recent,c.experience.note,groups.slice(0,3).map(company).join(''),'eight-experience experience-recent',13),
    summary('experience-earlier',t.experience,'03',t.earlier,'',groups.slice(3).map(company).join(''),'eight-experience experience-earlier',13,'','role-4'),
    summary('educatie',t.education,'04',t.education,'',c.education.items.map((x,i)=>piece(button('education-'+i,'education-card',`<span class="entry-eyebrow">${e(x.date)}</span><span class="entry-title">${e(x.name)}</span><span class="entry-description">${e(x.place)}</span><span class="entry-meta">${e(x.grade)}</span>`,`${x.name} — ${t.details}`),'education-entry')).join(''),'eight-education',10),
    summary('proiecte',t.projects,'05',t.projects,t.projectNote,c.projects.map(p=>piece(button('project-'+p.id,'project-card',`<span class="entry-title">${e(p.name)}</span><span class="entry-description">${e(projectDescriptions[locale][p.id])}</span>`,`${p.name} — ${t.details}`),'project-entry')).join(''),'eight-projects',15),
    summary('certificates-0',t.courses,'06',t.courses,t.courseNote,c.education.certificates.map((x,i)=>piece(button('course-'+i,'course-card',`<span class="entry-title">${e(x.displayName||x.name)}</span><span class="entry-meta">${e(x.issuer)} · ${e(x.date)}</span>`,`${x.name} — ${t.details}`),'course-entry')).join(''),'eight-courses',15),
    summary('competente',t.skills,'07',t.skills,t.skillsNote,c.skills.groups.map(g=>piece(button('skills-'+g.id,'skill-card',`<span class="entry-eyebrow">${g.items.length} ${e(t.items)}${g.learning?` + ${g.learning.reduce((n,l)=>n+l.items.length,0)} ${ro?'din cursuri':'from courses'}`:''}</span><span class="entry-title">${e(g.name)}</span><span class="entry-description">${e(skillDescriptions[g.id])}</span>`,`${g.name} — ${t.details}`),'skill-entry')).join('')+piece(button('ai-directions','ai-directions-card',`<span class="entry-title">${e(t.ai)}</span><span class="entry-description">${e(ro?'Livrare de produse AI · prototipare de fluxuri':'AI product delivery · workflow prototyping')}</span>`,`${t.ai} — ${t.details}`),'ai-directions-note'),'eight-skills',15),
    summary('contact',t.contact,'08',t.cta,'',piece(`<p class="closing-line">${e(closeLine)}</p>`)+piece(`<div class="closing-proofs">${fitLinks}</div>`)+piece(`<div class="closing-actions"><a class="download-button discuss-role" href="${e(roleEmail)}"><span class="cta-label">${ro?'Discutăm despre un rol':'Discuss a role'}</span><span class="cta-arrow" aria-hidden="true">↗</span></a><a class="download-button closing-download" href="assets/Radu_Luca_Victor_Recruiter_CV.pdf" download><span class="cta-label">${ro?'Descarcă CV-ul · 2 pagini':'Download 2-page CV'}</span><span class="cta-arrow" aria-hidden="true">↓</span></a></div><p class="download-note">${e(t.pdf)} · ${e(t.phone)}</p>`)+piece(`<div class="summary-contact-links">${contactLinks}</div>`),'contact-scene summary-contact eight-contact',15)
  ];
}
export function createDetailTemplates(c,locale,{e,link}){
  const ro=locale==='ro';const templates=[];
  const narrative=id=>`<section class="detail-case">${(caseNotes[locale][id]||[]).map(([title,text])=>`<h3>${e(title)}</h3><p>${e(text)}</p>`).join('')}</section>`;
  const add=(id,title,html)=>templates.push(`<template data-detail-id="${e(id)}"><h2>${e(title)}</h2>${html}</template>`);
  for(const group of companyGroups(c))add(group.key,group.company,(group.company.toLowerCase()==='akkodis'?narrative('akkodis')+`<h3>${ro?'Parcurs profesional':'Roles & responsibilities'}</h3>`:'')+group.roles.map(r=>`<section class="detail-record"><p class="detail-kicker">${e(r.date)}${r.location?' · '+e(r.location):''}</p><h3>${e(r.name)}</h3><ul>${r.bullets.map(b=>`<li>${e(b)}</li>`).join('')}</ul></section>`).join('')+`<p class="detail-note">${e(c.experience.note)}</p>`);
  c.education.items.forEach((x,i)=>add('education-'+i,x.name,`<p class="detail-kicker">${e(x.place)} · ${e(x.date)}</p><p>${e(x.grade)}</p><p>${e(x.text)}</p>${x.capstone?`<p>${e(x.capstone)}</p>`:''}`));
  for(const p of c.projects)add('project-'+p.id,p.name,`<p class="detail-kicker">${e(p.category)} · ${e(p.date)}</p>${caseNotes[locale][p.id]?narrative(p.id)+`<details class="detail-original"><summary>${ro?'Descriere completă din CV':'Full CV description'}</summary><p>${e(p.description)}</p><p>${e(p.role)}</p></details>`:`<p>${e(p.description)}</p><p>${e(p.role)}</p>`}<div class="tags">${p.tags.map(x=>`<span>${e(x)}</span>`).join('')}</div><p class="detail-note">${e(p.status)}</p>${casePath(locale,p.id)?`<a class="detail-study-link" href="${casePath(locale,p.id)}">${ro?'Citește studiul de caz complet':'Read the full case study'} ↗</a>`:''}${p.url?link(p.url,p.url.includes('github.com')?'GitHub':ro?'Site proiect':'Project website'):''}${p.image?`<figure><img src="${e(p.image)}" alt="${e(p.imageAlt)}" width="1440" height="960"><figcaption>${e(p.caption)}</figcaption></figure>`:''}`);
  c.education.certificates.forEach((x,i)=>add('course-'+i,x.name,`<dl><div><dt>${ro?'Organizație':'Issuer'}</dt><dd>${e(x.issuer)}</dd></div><div><dt>${ro?'Data':'Date'}</dt><dd>${e(x.date)}</dd></div>${x.type?`<div><dt>${ro?'Tip':'Credential type'}</dt><dd>${e(x.type)}</dd></div>`:''}${x.expiresOn?`<div><dt>${ro?'Valabilitate':'Validity'}</dt><dd>${e(x.issuedOn)} — ${e(x.expiresOn)}</dd></div>`:''}${x.credentialId?`<div><dt>${ro?'ID acreditare':'Credential ID'}</dt><dd>${e(x.credentialId)}</dd></div>`:''}</dl><p class="detail-note">${e(x.description||(ro?'Înregistrare de formare din CV.':'Learning record from the CV.'))}</p>${x.skills?`<h3>${ro?'Competențe dobândite prin curs':'Course skills'}</h3><ul>${x.skills.map(s=>`<li>${e(s)}</li>`).join('')}</ul>`:''}${x.url?link(x.url,ro?'Verifică acreditarea':'Verify credential'):''}`));
  for(const g of c.skills.groups)add('skills-'+g.id,g.name,`<p>${e(g.context)}</p><ul class="detail-skills">${g.items.map(x=>`<li>${e(x)}</li>`).join('')}</ul>${g.learning?`<h3>${ro?'Competențe dobândite prin cursuri':'Course learning — OpenAI Academy & Alison'}</h3>${g.learning.map(l=>`<section class="detail-record"><h3>${e(l.course)}</h3><ul>${l.items.map(s=>`<li>${e(s)}</li>`).join('')}</ul>${link(l.url,ro?'Verifică acreditarea':'Verify credential')}</section>`).join('')}`:''}${g.id==='ai'?`<h3>${ro?'Direcții profesionale în AI':'AI career directions'}</h3><ul>${directions[locale].map(x=>`<li>${e(x)}</li>`).join('')}</ul>`:''}`);
  add('ai-directions',ro?'Direcții profesionale în AI':'AI career directions',`<p>${ro?'Direcții bazate pe coordonarea tehnică, definirea produselor și proiectele cu implementare asistată de AI din CV.':'Directions grounded in the CV’s technical coordination, product definition and AI-assisted independent projects.'}</p><div class="career-proof">${directions[locale].map((x,i)=>{
    const proof=ro?[
      ['Definirea cerințelor, UX-ului și criteriilor de acceptare pentru produse independente cu implementare asistată de AI.','project-victor','Victor OS'],
      ['Prioritizare, dependențe, riscuri și raportare la milestone în coordonarea validării serviciilor conectate.','company-0','Experiența Akkodis'],
      ['Transformarea unui flux de analiză într-o aplicație, cu reguli de trasabilitate, teste de regresie și verificări de build.','project-neon','NeonObservatory']
    ]:[
      ['Requirements, UX and acceptance criteria for independent products with AI-assisted implementation.','project-victor','Victor OS'],
      ['Priorities, dependencies, risks and milestone reporting in connected-services validation coordination.','company-0','Akkodis experience'],
      ['Turning an analysis workflow into an application, with traceability rules, regression checks and build verification.','project-neon','NeonObservatory']
    ];
    return `<section class="detail-case"><h3>${e(x)}</h3><p>${e(proof[i][0])}</p><button type="button" class="detail-proof-link" data-detail="${proof[i][1]}">${e(proof[i][2])} <span aria-hidden="true">↗</span></button></section>`;
  }).join('')}</div><h3>${ro?'Competențe existente':'Existing skills'}</h3><ul>${c.skills.groups.find(x=>x.id==='ai').items.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`);
  return `<div id="detail-templates" hidden>${templates.join('\n')}</div>`;
}
