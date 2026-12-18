import assert from 'node:assert/strict';
import {classifyDetail,classifyLink,classifyPage,cleanPageLocation,cleanReferrer,createMeasurement,productionEnabled} from '../public/analytics.js';
const location={protocol:'https:',hostname:'radulucavictor.ro',pathname:'/',search:'?analytics_debug=1&key=DO_NOT_SEND'};
const measurementId='G-TEST123456';
let clock=0,loads=0,visible=true;const commands=[];
let queuedAtLoad=[];
const tracker=createMeasurement({location,measurementId,referrer:'https://example.org/private/path?email=private@example.com#secret',now:()=>clock,visibility:()=>visible,loadGoogle:()=>{loads++;queuedAtLoad=commands.map(c=>[...c]);},command:(...args)=>commands.push(args)});
tracker.emit('cv_download',{cv_format:'full'});clock=20000;tracker.tick();
assert.equal(loads,0);assert.equal(commands.length,0,'No Google load or commands before consent');
tracker.decline();tracker.tick();assert.equal(commands.length,0);
tracker.accept();assert.equal(loads,1);
assert.deepEqual(queuedAtLoad.map(c=>c[0]),['consent','set','js','config','event'],'Privacy/configuration queue must exist before loading Google');
assert.equal(queuedAtLoad[1][1].send_page_view,false,'Global page-view suppression precedes js bootstrap');
assert.equal(queuedAtLoad[1][1].page_location,'https://radulucavictor.ro/');
assert.equal(queuedAtLoad[1][1].page_referrer,'https://example.org/');
assert.equal(commands.filter(c=>c[0]==='event'&&c[1]==='page_view').length,1);
location.hash='#detail=course-0';clock+=100;tracker.tick();location.hash='#certificates-0';tracker.tick();
assert.equal(commands.filter(c=>c[0]==='event'&&c[1]==='page_view').length,1,'Slides, loops and detail hash changes never emit pageviews');
assert.equal(commands.find(c=>c[0]==='config')[2].send_page_view,false);
assert.equal(commands.find(c=>c[0]==='config')[2].allow_google_signals,false);
assert.equal(commands.find(c=>c[0]==='config')[2].debug_mode,true);
clock+=4000;tracker.tick();visible=false;tracker.tick(false);clock+=60000;tracker.tick(false);
assert.equal(commands.filter(c=>c[1]==='cv_engaged').length,0,'Hidden time does not count');
visible=true;tracker.tick(true);clock+=6000;tracker.tick(true);clock+=50000;tracker.tick(true);
assert.equal(commands.filter(c=>c[1]==='cv_engaged').length,1,'Engagement emits once after 10 foreground seconds');
tracker.emit('cv_read_open',{read_source:'reader'},true);tracker.emit('cv_read_open',{read_source:'reader'},true);
assert.equal(commands.filter(c=>c[1]==='cv_read_open').length,1);
const before=commands.length;tracker.decline();tracker.emit('cv_detail_open',{content_id:'course-0'});assert.equal(commands.length,before);
tracker.accept();assert.equal(loads,1);assert.equal(commands.filter(c=>c[1]==='page_view').length,1,'Reconsent does not inflate views');
assert.equal(tracker.emit('secret_event',{}),false);
assert(!JSON.stringify(commands).includes('DO_NOT_SEND'));assert(!JSON.stringify(commands).includes('private/path'));assert(!JSON.stringify(commands).includes('private@example.com'));
assert.equal(cleanPageLocation({...location,pathname:'/ro.html'}),'https://radulucavictor.ro/ro.html');
assert.equal(cleanReferrer('mailto:contact@example.com'),'');
assert(!productionEnabled({...location,hostname:'localhost'},measurementId));
assert(!productionEnabled({...location,hostname:'radu-luca-victor.rlvphotoart.chatgpt.site'},measurementId));
assert(!productionEnabled({...location,protocol:'http:'},measurementId));assert(!productionEnabled(location,'G-placeholder'));
let disallowedLoads=0;const local=createMeasurement({location:{...location,hostname:'localhost'},measurementId,loadGoogle:()=>disallowedLoads++,command:()=>assert.fail('Preview must not send Google commands')});local.accept();local.emit('cv_engaged');assert.equal(disallowedLoads,0);
assert.deepEqual(classifyDetail('project-neon'),{content_type:'project',content_id:'project-neon'});
assert.equal(classifyDetail('course-0?key=secret'),null);assert.equal(classifyDetail('project-private'),null);assert.equal(classifyDetail('company-99'),null);
assert.deepEqual(classifyLink('/assets/Radu_Luca_Victor_CV.pdf?key=secret','https://radulucavictor.ro/'),{name:'cv_download',parameters:{cv_format:'full',file_name:'Radu_Luca_Victor_CV.pdf'}});
assert.equal(classifyLink('https://oaiacademy.credential.net/id?key=secret','https://radulucavictor.ro/'),null);
assert.equal(classifyLink('https://evil.example/assets/Radu_Luca_Victor_CV.pdf','https://radulucavictor.ro/'),null);
assert.deepEqual(classifyLink('mailto:contact@radulucavictor.ro?subject=private','https://radulucavictor.ro/'),{name:'contact_click',parameters:{contact_method:'email'}});
assert.deepEqual(classifyLink('https://www.linkedin.com/in/rlvphotoart/?secret=1','https://radulucavictor.ro/'),{name:'contact_click',parameters:{contact_method:'linkedin'}});
// Editorial URLs are exact-allowlisted; arbitrary slugs and private query/hash
// values cannot enter GA locations or bounded content dimensions.
for (const path of ['/about/','/projects/','/insights/','/ro/despre/','/ro/proiecte/','/ro/articole/',
  '/projects/neonobservatory/','/projects/adb-validation-console/','/projects/aura-desk/',
  '/ro/proiecte/neonobservatory/','/ro/proiecte/adb-validation-console/','/ro/proiecte/aura-desk/',
  '/insights/evidence-first-validation/','/insights/ai-acceptance-criteria/','/insights/canalyzer-15-assistant/',
  '/ro/articole/evidence-first-validation/','/ro/articole/ai-acceptance-criteria/','/ro/articole/canalyzer-15-assistant/']) {
  assert.equal(cleanPageLocation({...location,pathname:path}), 'https://radulucavictor.ro'+path);
}
assert.equal(cleanPageLocation({...location,pathname:'/private/profile-secret/'}),'https://radulucavictor.ro/');
// Client-facing pages keep their own location so business traffic is visible.
for (const path of ['/projects/aristocut/','/ro/proiecte/aristocut/','/for-business/','/ro/pentru-afaceri/',
  '/for-business/salon-booking/','/ro/pentru-afaceri/programari-salon/','/for-business/sent/','/ro/pentru-afaceri/trimis/']) {
  assert.equal(cleanPageLocation({...location,pathname:path}), 'https://radulucavictor.ro'+path);
}
assert.deepEqual(classifyPage('/ro/proiecte/aristocut/'),{content_type:'case_study',content_id:'aristocut'});
assert.deepEqual(classifyPage('/ro/pentru-afaceri/'),{content_type:'business',content_id:'for-business'});
assert.deepEqual(classifyPage('/for-business/bidding-platform/'),{content_type:'solution',content_id:'prolot'});
assert.deepEqual(classifyPage('/ro/pentru-afaceri/platforma-licitatii/'),{content_type:'solution',content_id:'prolot'});
assert.deepEqual(classifyPage('/ro/pentru-afaceri/trimis/'),{content_type:'lead',content_id:'project_brief_sent'});
assert.equal(classifyPage('/for-business/unknown/'),null);
assert.equal(classifyPage('/projects/credential?key=secret/'),null);
for (const path of ['/insights/canalyzer-15-assistant/','/ro/articole/canalyzer-15-assistant/']) {
  assert.deepEqual(classifyPage(path), {content_type:'article',content_id:'canalyzer-15-assistant'});
}
assert.deepEqual(classifyPage('/ro/proiecte/neonobservatory/'),{content_type:'case_study',content_id:'neonobservatory'});
assert.deepEqual(classifyPage('/ro/articole/ai-acceptance-criteria/'),{content_type:'article',content_id:'ai-acceptance-criteria'});
let articleClock=0,articleLoads=0;const articleCommands=[];
const article=createMeasurement({location:{...location,pathname:'/ro/articole/ai-acceptance-criteria/',search:'?view=read&key=DO_NOT_SEND',hash:'#secret'},measurementId,
  now:()=>articleClock,loadGoogle:()=>articleLoads++,command:(...args)=>articleCommands.push(args)});
article.accept();articleClock=10000;article.tick();articleClock=20000;article.tick();
assert.equal(articleLoads,1);
assert.equal(articleCommands.filter(c=>c[0]==='event'&&c[1]==='cv_read_open').length,0,'An article is not the CV reader');
assert.equal(articleCommands.filter(c=>c[0]==='event'&&c[1]==='cv_engaged').length,0,'Article engagement must not inflate CV engagement');
assert.equal(articleCommands.filter(c=>c[0]==='event'&&c[1]==='content_engaged').length,1);
const articleEvent=articleCommands.find(c=>c[1]==='content_engaged')[2];
assert.equal(articleEvent.language,'ro');assert.equal(articleEvent.content_type,'article');
assert.equal(articleEvent.content_id,'ai-acceptance-criteria');
assert.equal(articleEvent.page_location,'https://radulucavictor.ro/ro/articole/ai-acceptance-criteria/');
assert(!JSON.stringify(articleCommands).includes('DO_NOT_SEND'));assert(!JSON.stringify(articleCommands).includes('#secret'));
console.log('Analytics passed: explicit consent, production guard, one page view, foreground engagement, sanitized controlled events, no credential URLs.');

{
  const sent=[]; const m=createMeasurement({location:{...location,pathname:'/ro/pentru-afaceri/trimis/'},measurementId:'G-5ZHXSYY5M6',loadGoogle(){},command:(...a)=>sent.push(a)});
  m.accept(); m.accept();
  assert.equal(sent.filter(a=>a[0]==='event'&&a[1]==='generate_lead').length,1);
  assert.equal(sent.find(a=>a[1]==='generate_lead')[2].page_location,'https://radulucavictor.ro/ro/pentru-afaceri/trimis/');
}
console.log('lead tracking ok');
