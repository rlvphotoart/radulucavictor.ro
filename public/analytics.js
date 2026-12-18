/* Consent-gated, deliberately bounded measurement for the public CV. */
const CONSENT_KEY = 'rlv-analytics-consent-v1';
const HOSTS = new Set(['radulucavictor.ro', 'www.radulucavictor.ro']);
const GA_ID = /^G-[A-Z0-9]{6,20}$/;
const AD_CONSENT = {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};

const CASE_SLUGS = ['aristocut','neonobservatory','adb-validation-console','aura-desk'];
const ARTICLE_SLUGS = ['evidence-first-validation','ai-acceptance-criteria','canalyzer-15-assistant'];
const EDITORIAL_PATHS = new Set([
  '/about/','/projects/','/insights/','/ro/despre/','/ro/proiecte/','/ro/articole/',
  ...CASE_SLUGS.flatMap(slug=>['/projects/'+slug+'/', '/ro/proiecte/'+slug+'/']),
  ...ARTICLE_SLUGS.flatMap(slug=>['/insights/'+slug+'/', '/ro/articole/'+slug+'/'])
]);
// Client-facing pages: exact EN/RO paths mapped to one stable solution id.
const SOLUTIONS = {
  salons:['salon-booking','programari-salon'], prolot:['bidding-platform','platforma-licitatii'],
  data:['data-tools','instrumente-date'], diagnostics:['diagnostic-tools','instrumente-diagnoza'],
  mobile:['mobile-apps','aplicatii-mobile'], devices:['connected-devices','dispozitive-conectate'],
  workspaces:['internal-tools','instrumente-interne'], crm:['crm-workflows','fluxuri-crm']
};
const BUSINESS_PAGES = new Map([
  ['/for-business/',{content_type:'business',content_id:'for-business'}],
  ['/ro/pentru-afaceri/',{content_type:'business',content_id:'for-business'}],
  ['/for-business/sent/',{content_type:'lead',content_id:'project_brief_sent'}],
  ['/ro/pentru-afaceri/trimis/',{content_type:'lead',content_id:'project_brief_sent'}],
  ...Object.entries(SOLUTIONS).flatMap(([id,[en,ro]])=>[
    ['/for-business/'+en+'/',{content_type:'solution',content_id:id}],
    ['/ro/pentru-afaceri/'+ro+'/',{content_type:'solution',content_id:id}]])
]);

export function cleanPageLocation(location) {
  const path = location.pathname === '/ro.html' ? '/ro.html' : EDITORIAL_PATHS.has(location.pathname) || BUSINESS_PAGES.has(location.pathname) ? location.pathname : '/';
  return 'https://radulucavictor.ro' + path;
}

export function classifyPage(path) {
  if (BUSINESS_PAGES.has(path)) return {...BUSINESS_PAGES.get(path)};
  if (!EDITORIAL_PATHS.has(path)) return null;
  const parts=path.split('/').filter(Boolean), slug=parts.at(-1);
  if (CASE_SLUGS.includes(slug)) return {content_type:'case_study', content_id:slug};
  if (ARTICLE_SLUGS.includes(slug)) return {content_type:'article', content_id:slug};
  return {content_type:slug==='about'||slug==='despre'?'about':'index',
    content_id:slug==='despre'?'about':slug==='proiecte'?'projects':slug==='articole'?'insights':slug};
}

export function cleanReferrer(value) {
  try { const url = new URL(value); return /^https?:$/.test(url.protocol) ? url.origin + '/' : ''; }
  catch { return ''; }
}

export function productionEnabled(location, measurementId) {
  return location.protocol === 'https:' && HOSTS.has(location.hostname) && GA_ID.test(measurementId || '');
}

export function classifyDetail(value) {
  const fixed = [
    ['project', /^project-(aura|neon|victor|duelens|adb|validation|crm)$/],
    ['skill', /^skills-(leadership|automotive|quality|digital|ai|business)$/],
    ['experience', /^company-[0-7]$/],
    ['education', /^education-[01]$/],
    ['credential', /^course-(?:[0-9]|[1-9][0-9])$/],
    ['career', /^ai-directions$/]
  ];
  for (const [content_type, pattern] of fixed) if (pattern.test(value || '')) return {content_type, content_id:value};
  return null;
}

export function classifyLink(href, base) {
  let url;
  try { url = new URL(href, base); } catch { return null; }
  if (url.protocol === 'https:' && HOSTS.has(url.hostname)) {
    const formats = {
      '/assets/Radu_Luca_Victor_CV.pdf':['full', 'Radu_Luca_Victor_CV.pdf'],
      '/assets/Radu_Luca_Victor_Recruiter_CV.pdf':['recruiter', 'Radu_Luca_Victor_Recruiter_CV.pdf']
    };
    if (formats[url.pathname]) {
      const [cv_format, file_name] = formats[url.pathname];
      return {name:'cv_download', parameters:{cv_format, file_name}};
    }
  }
  if (url.protocol === 'mailto:' && url.pathname.toLowerCase() === 'contact@radulucavictor.ro')
    return {name:'contact_click', parameters:{contact_method:'email'}};
  if (url.protocol !== 'https:') return null;
  if (['www.linkedin.com','linkedin.com'].includes(url.hostname) && /^\/in\/rlvphotoart\/?$/.test(url.pathname))
    return {name:'contact_click', parameters:{contact_method:'linkedin'}};
  if (url.hostname === 'github.com' && /^\/rlvphotoart\/?$/.test(url.pathname))
    return {name:'contact_click', parameters:{contact_method:'github'}};
  return null;
}

export function createMeasurement({location, measurementId, referrer='', loadGoogle, command, now=()=>performance.now(), visibility=()=>true}) {
  const enabled = productionEnabled(location, measurementId);
  const lang = location.pathname === '/ro.html' || location.pathname.startsWith('/ro/') ? 'ro' : 'en';
  const page = classifyPage(location.pathname);
  const debug = new URLSearchParams(location.search || '').get('analytics_debug') === '1';
  const common = {page_location:cleanPageLocation(location), page_referrer:cleanReferrer(referrer), language:lang, ...(debug ? {debug_mode:true} : {})};
  let accepted = false, initialized = false, last = now(), visible = visibility(), visibleMs = 0;
  const once = new Set();
  const allowedEvents = new Set(['cv_read_open','cv_engaged','cv_download','cv_detail_open','contact_click','content_engaged','generate_lead']);
  function emit(name, parameters={}, unique=false) {
    if (!accepted || !enabled || !allowedEvents.has(name) || (unique && once.has(name))) return false;
    if (unique) once.add(name);
    command('event', name, {...common, ...parameters});
    return true;
  }
  function accept() {
    accepted = true; last = now(); visible = visibility();
    if (!enabled) return;
    if (!initialized) {
      initialized = true;
      command('consent', 'default', {...AD_CONSENT, analytics_storage:'granted'});
      // Unified Google-tag destinations can initialize from `js` before a later
      // config command. Establish privacy/pageview defaults before that trigger.
      command('set', {...common, send_page_view:false, allow_google_signals:false,
        allow_ad_personalization_signals:false});
      command('js', new Date());
      command('config', measurementId, {...common, send_page_view:false, allow_google_signals:false,
        allow_ad_personalization_signals:false, cookie_flags:'SameSite=Lax;Secure'});
      command('event', 'page_view', common);
      // The first script execution must see the complete configuration queue.
      loadGoogle();
    } else command('consent', 'update', {...AD_CONSENT, analytics_storage:'granted'});
    if (page?.content_type === 'lead') emit('generate_lead', {lead_source:'project_brief', language:lang}, true);
    if (!page && new URLSearchParams(location.search || '').get('view') === 'read') emit('cv_read_open', {read_source:'direct'}, true);
  }
  function decline() { accepted = false; visibleMs = 0; last = now(); }
  function tick(isVisible=visibility()) {
    const current = now();
    if (accepted && visible) visibleMs += Math.max(0, current-last);
    last = current; visible = isVisible;
    if (accepted && visibleMs >= 10000) emit(page ? 'content_engaged' : 'cv_engaged',
      {...(page || {}), engagement_threshold_seconds:10}, true);
  }
  return {accept, decline, tick, emit, enabled, get accepted(){return accepted;}, get initialized(){return initialized;}};
}

function removeAnalyticsCookies(win, doc) {
  const names = doc.cookie.split(';').map(part=>part.trim().split('=')[0]).filter(name=>/^(_ga(?:_|$)|_gid$|_gat(?:_|$))/.test(name));
  for (const name of names) for (const domain of ['', win.location.hostname, '.radulucavictor.ro'])
    doc.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax; Secure${domain ? '; Domain='+domain : ''}`;
}

export function installAnalytics(win=window, doc=document) {
  const measurementId = doc.querySelector('meta[name="ga-measurement-id"]')?.content || '';
  if (!GA_ID.test(measurementId)) return null;
  const ro = doc.documentElement.lang === 'ro';
  const words = ro ? {
    title:'Statistici, doar cu acordul tău',
    text:'Google Analytics măsoară vizitele și interacțiunile cu CV-ul. Descărcările înseamnă clicuri pe link, nu confirmarea citirii. Funcțiile publicitare sunt dezactivate.',
    accept:'Accept statisticile', decline:'Refuz', privacy:'Confidențialitate și statistici', policy:'Politica Google',
    accepted:'Statisticile sunt activate. Poți retrage acordul oricând.', declined:'Statisticile sunt dezactivate.'
  } : {
    title:'Analytics, with your permission',
    text:'Google Analytics measures visits and CV interactions. Downloads mean link clicks, not confirmation of reading. Advertising features are disabled.',
    accept:'Accept analytics', decline:'Decline', privacy:'Privacy & analytics', policy:'Google privacy policy',
    accepted:'Analytics is enabled. You can withdraw consent at any time.', declined:'Analytics is disabled.'
  };
  let script = null;
  // gtag.js consumes the official Arguments-object queue format.
  function command() { win.dataLayer = win.dataLayer || []; win.dataLayer.push(arguments); }
  const measurement = createMeasurement({location:win.location, measurementId, referrer:doc.referrer,
    now:()=>win.performance.now(), visibility:()=>doc.visibilityState==='visible' && doc.hasFocus(), command,
    loadGoogle:()=>{
      win['ga-disable-'+measurementId] = false;
      script = doc.createElement('script'); script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id='+measurementId;
      script.dataset.rlvAnalytics = 'google'; doc.head.append(script);
    }
  });
  const region = doc.createElement('aside'); region.className = 'analytics-consent'; region.setAttribute('role','region');
  region.setAttribute('aria-label', words.privacy);
  const title = doc.createElement('h2'); title.textContent = words.title;
  const description = doc.createElement('p'); description.textContent = words.text;
  const policy = doc.createElement('a'); policy.href='https://policies.google.com/privacy'; policy.target='_blank'; policy.rel='noopener noreferrer'; policy.textContent=words.policy;
  const actions=doc.createElement('div'); actions.className='analytics-consent-actions';
  const accept=doc.createElement('button'); accept.type='button'; accept.textContent=words.accept;
  const decline=doc.createElement('button'); decline.type='button'; decline.textContent=words.decline;
  actions.append(accept,decline); region.append(title,description,policy,actions);
  const privacy=doc.createElement('button'); privacy.type='button'; privacy.className='analytics-privacy'; privacy.textContent=words.privacy;
  privacy.setAttribute('aria-expanded','false');
  const status=doc.createElement('span'); status.className='analytics-status'; status.setAttribute('role','status');
  doc.body.append(region,privacy,status);
  function dismiss() { region.hidden=true; privacy.setAttribute('aria-expanded','false'); }
  function persist(value) { try { win.localStorage.setItem(CONSENT_KEY,value); } catch {} }
  function chooseAccept() {
    win['ga-disable-'+measurementId]=false;
    measurement.accept(); persist('accepted'); dismiss(); status.textContent=words.accepted;
    if (doc.documentElement.classList.contains('read-mode')) measurement.emit('cv_read_open',{read_source:'reader'},true);
    privacy.focus({preventScroll:true});
  }
  function chooseDecline() {
    win['ga-disable-'+measurementId]=true;
    measurement.decline(); persist('declined');
    if (measurement.initialized) command('consent','update',{...AD_CONSENT,analytics_storage:'denied'});
    removeAnalyticsCookies(win,doc); dismiss(); status.textContent=words.declined; privacy.focus({preventScroll:true});
  }
  accept.addEventListener('click',chooseAccept); decline.addEventListener('click',chooseDecline);
  privacy.addEventListener('click',()=>{region.hidden=!region.hidden;privacy.setAttribute('aria-expanded',String(!region.hidden));if(!region.hidden)accept.focus({preventScroll:true});});
  let saved=null; try {saved=win.localStorage.getItem(CONSENT_KEY);} catch {}
  if (saved==='accepted') {measurement.accept();dismiss();}
  else if (saved==='declined') {win['ga-disable-'+measurementId]=true;dismiss();}
  else privacy.setAttribute('aria-expanded','true');
  const tick=()=>measurement.tick();
  let interval=win.setInterval(tick,1000);
  doc.addEventListener('visibilitychange',tick); win.addEventListener('focus',tick);win.addEventListener('blur',()=>measurement.tick(false));
  doc.addEventListener('click',event=>{
    const target=event.target?.closest?.('a,button'); if (!target || !measurement.accepted) return;
    if (target.matches('.read-toggle') && doc.documentElement.classList.contains('read-mode')) measurement.emit('cv_read_open',{read_source:'reader'},true);
    const detail=classifyDetail(target.dataset.detail);if(detail)measurement.emit('cv_detail_open',detail);
    if (target.tagName === 'A') {
      const classified=classifyLink(target.getAttribute('href'),win.location.href);
      if(classified)measurement.emit(classified.name,classified.parameters);
    }
  });
  win.addEventListener('pagehide',()=>{measurement.tick(false);win.clearInterval(interval);});
  win.addEventListener('pageshow',event=>{if(event.persisted){tick();win.clearInterval(interval);interval=win.setInterval(tick,1000);}});
  return measurement;
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') installAnalytics();
