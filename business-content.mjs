// Bilingual copy for the client-facing "For businesses" page. No prices: the form asks for the client's budget.
// Keep evidence qualifiers (pilot, demo data) in line with the case studies.
export const businessContent={
 en:{
  title:'Software for small businesses — booking, platforms and internal tools',
  navLabel:'For businesses',
  description:'Radu Luca Victor builds web platforms and tools for small businesses: booking and loyalty for salons, bidding platforms, internal tools and reporting. Describe your project and get a reply by email.',
  eyebrow:'For businesses',
  headline:'Software shaped around the way your business already works.',
  intro:'I build booking systems, platforms, internal tools and connected devices for small businesses, from the first conversation to a working product you own. Below is what I have built so far and a short form to tell me about your project.',
  ctaPrimary:'Describe your project',solutionLink:'See the solution',crumb:'For businesses',ctaSecondary:'See the case studies',
  offersTitle:'What I can build for you',
  offersIntro:'Each line starts from a project that already exists, so you can open it and judge the work for yourself.',
  forLabel:'Who it is for',getLabel:'What you get',proofLabel:'Built so far',
  offers:[
   {solution:'salons',who:'Salons and barbershops',what:'Online booking with a staff agenda, email confirmations, a points club and QR check-in, under your salon’s name.',proof:'Aristocut',status:'Live pilot in Bucharest',links:[{label:'Case study',url:'/projects/aristocut/'},{label:'Presentation (PDF, Romanian)',url:'/assets/Platforma-barbershop-pitch.pdf'}]},
   {solution:'prolot',who:'Marketplaces and bidding',what:'A platform that brings clients and providers together: verified companies, sealed offers, deadlines and a budget estimator.',proof:'ProLot',status:'Pilot · construction works tendered by trade lots',links:[{label:'Open the pilot',url:'https://prolot.vercel.app/'}]},
   {solution:'data',who:'Teams that work with data',what:'Desktop tools that compare files and logs, flag differences and export the Excel report your team already uses.',proof:'NeonObservatory',status:'Desktop application · regression checks',links:[{label:'Case study',url:'/projects/neonobservatory/'}]},
   {solution:'diagnostics',who:'Technical and service teams',what:'Consoles that turn repetitive checks into one-click presets, with logs, screenshots and a report at the end.',proof:'ADB Validation Console',status:'Independent tool · 92 presets',links:[{label:'Case study',url:'/projects/adb-validation-console/'}]},
   {solution:'mobile',who:'Everyday paperwork',what:'Mobile apps that keep data on the phone, read documents with OCR and remind people before a deadline.',proof:'DueLens',status:'Working MVP · store release in preparation',links:[{label:'Open DueLens',url:'https://duelens.app'}]},
   {solution:'devices',who:'Shops, offices and homes',what:'Small Wi-Fi touchscreens that show your own data, set up from a phone and updated without a cable.',proof:'AURA Desk · Hearth Home',status:'Working device · public firmware releases',links:[{label:'Case study',url:'/projects/aura-desk/'}]},
   {solution:'workspaces',who:'Teams that outgrew spreadsheets',what:'Private dashboards for tasks, projects and notes, with sign-in, sync across devices, offline use and backups.',proof:'Victor OS',status:'Personal platform · public demo source',links:[{label:'Explore the source',url:'https://github.com/rlvphotoart/victor-os'}]},
   {solution:'crm',who:'Sales teams',what:'A CRM configured around your process, from the first enquiry to the contract, the invoice and the handover.',proof:'AmoCRM & MiniCRM',status:'Workflow for about 250 monthly users',links:[]}
  ],
  ideasTitle:'More ideas from smaller projects',
  ideasIntro:'Experiments and tools I built for myself or for testing work. Each one could become something for your business.',
  ideas:[
   {idea:'Charts for your presentations',basis:'GraphMaster Pro: a web app that turns pasted figures into line, bar or pie charts and exports them as images.',url:'https://github.com/rlvphotoart/graphmaster-pro'},
   {idea:'Automatic checks on the files your equipment produces',basis:'Log Signal Validator: a desktop app that finds missing, wrong or out-of-range values and timing gaps in logs, offline, with PDF and Excel reports.',url:'https://github.com/rlvphotoart/AllTypeOfLogs'},
   {idea:'Daily stand-ups and team task tracking',basis:'Small web apps for tasks, blockers and team activity, built while trying out lighter ways to run a team.'},
   {idea:'An AI assistant for the software your team uses',basis:'CANalyzer 15 Assistant: an AI skill that helps write and debug test scripts and analyse recorded traces for a specialist automotive tool.',url:'https://github.com/rlvphotoart/canalyzer-15-assistant'},
   {idea:'Android apps for checks in the field',basis:'IVI Security Lab: signed Android apps for controlled Bluetooth authorization checks against car infotainment units, with evidence reports.',url:'https://github.com/rlvphotoart/ivi-security-lab'}
  ],
  stepsTitle:'How we work together',
  steps:[
   {title:'Conversation',text:'You tell me how the work runs today and where it gets stuck. I ask questions until I understand the routine.'},
   {title:'Proposal',text:'I come back with the scope, a clickable demo where it helps, a timeline and a price for your situation.'},
   {title:'Build and check',text:'I build in small steps that you can try. Every change is tested before it reaches you.'},
   {title:'Launch',text:'The product goes live under your name, next to your current tool if you need a transition. We agree on maintenance from the start.'}
  ],
  formTitle:'Tell me about your project',
  formIntro:'A few lines are enough. I reply by email, usually within two working days.',
  fields:{name:'Your name',email:'Email',company:'Business name',companyHint:'Optional',type:'What do you need?',budget:'Budget you have in mind',message:'Describe the project',messageHint:'What does the business do, what should the software solve, and is there a deadline?'},
  types:['Booking and loyalty for a salon','A platform or marketplace','An internal tool or automation','A mobile app','A connected device or screen','A CRM or sales workflow','A presentation website','Something else'],
  budgets:['Not sure yet','Under €1,000','€1,000 – €3,000','€3,000 – €7,000','Over €7,000'],
  submit:'Send the project',
  privacy:'The form is delivered to my inbox through FormSubmit. I use your details only to reply to you.',
  altContact:'Prefer email? Write to',
  subject:'New project request from radulucavictor.ro',
  sentTitle:'Thank you, your project was sent',
  sentText:'I will read it and reply by email, usually within two working days. In the meantime you can look through the case studies.',
  sentBack:'Back to the businesses page',
  homeLink:'Building something for your business? See what I can make',
  footerTitle:'Have a project in mind?',footerText:'Write to me, or use the form above. Recruiters can find my CV and experience on the homepage.'
 },
 ro:{
  title:'Software pentru afaceri mici — programări, platforme și instrumente interne',
  navLabel:'Pentru afaceri',
  description:'Radu Luca Victor construiește platforme web și instrumente pentru afaceri mici: programări și fidelizare pentru saloane, platforme de licitații, instrumente interne și rapoarte. Descrie proiectul și primești răspuns pe email.',
  eyebrow:'Pentru afaceri',
  headline:'Software construit pe felul în care lucrează deja afacerea ta.',
  intro:'Construiesc sisteme de programări, platforme, instrumente interne și dispozitive conectate pentru afaceri mici, de la prima discuție până la un produs funcțional care îți aparține. Mai jos vezi ce am construit până acum și un formular scurt în care îmi poți descrie proiectul.',
  ctaPrimary:'Descrie proiectul',solutionLink:'Vezi soluția',crumb:'Pentru afaceri',ctaSecondary:'Vezi studiile de caz',
  offersTitle:'Ce pot construi pentru tine',
  offersIntro:'Fiecare rând pornește de la un proiect care există deja, așa că îl poți deschide și judeca singur.',
  forLabel:'Pentru cine',getLabel:'Ce primești',proofLabel:'Construit deja',
  offers:[
   {solution:'salons',who:'Saloane și barbershopuri',what:'Programări online cu agenda personalului, confirmări pe email, club de puncte și recepție cu cod QR, sub numele salonului tău.',proof:'Aristocut',status:'Pilot live în București',links:[{label:'Studiu de caz',url:'/ro/proiecte/aristocut/'},{label:'Prezentare (PDF)',url:'/assets/Platforma-barbershop-pitch.pdf'}]},
   {solution:'prolot',who:'Platforme și licitații',what:'O platformă care aduce împreună clienți și prestatori: firme verificate, oferte sigilate, termene și un estimator de buget.',proof:'ProLot',status:'Pilot · lucrări de construcții licitate pe loturi',links:[{label:'Deschide pilotul',url:'https://prolot.vercel.app/'}]},
   {solution:'data',who:'Echipe care lucrează cu date',what:'Aplicații desktop care compară fișiere și loguri, semnalează diferențele și exportă raportul Excel pe care echipa îl folosește deja.',proof:'NeonObservatory',status:'Aplicație desktop · verificări de regresie',links:[{label:'Studiu de caz',url:'/ro/proiecte/neonobservatory/'}]},
   {solution:'diagnostics',who:'Echipe tehnice și de service',what:'Console care transformă verificările repetitive în preseturi de un clic, cu loguri, capturi de ecran și un raport la final.',proof:'ADB Validation Console',status:'Instrument independent · 92 de preseturi',links:[{label:'Studiu de caz',url:'/ro/proiecte/adb-validation-console/'}]},
   {solution:'mobile',who:'Hârtii și termene',what:'Aplicații mobile care păstrează datele pe telefon, citesc documentele cu OCR și amintesc din timp de termene.',proof:'DueLens',status:'MVP funcțional · lansare în magazine în pregătire',links:[{label:'Deschide DueLens',url:'https://duelens.app'}]},
   {solution:'devices',who:'Magazine, birouri și case',what:'Ecrane tactile Wi-Fi mici, care arată datele tale, se configurează de pe telefon și se actualizează fără cablu.',proof:'AURA Desk · Hearth Home',status:'Dispozitiv funcțional · versiuni publice de firmware',links:[{label:'Studiu de caz',url:'/ro/proiecte/aura-desk/'}]},
   {solution:'workspaces',who:'Echipe care au depășit tabelele',what:'Dashboarduri private pentru sarcini, proiecte și notițe, cu autentificare, sincronizare, folosire offline și copii de rezervă.',proof:'Victor OS',status:'Platformă personală · sursă publică demo',links:[{label:'Explorează sursa',url:'https://github.com/rlvphotoart/victor-os'}]},
   {solution:'crm',who:'Echipe de vânzări',what:'Un CRM configurat după procesul tău, de la prima cerere la contract, factură și predare.',proof:'AmoCRM și MiniCRM',status:'Flux pentru aproximativ 250 de utilizatori lunari',links:[]}
  ],
  ideasTitle:'Alte idei, din proiecte mai mici',
  ideasIntro:'Experimente și instrumente construite pentru mine sau pentru munca de testare. Fiecare poate deveni ceva pentru afacerea ta.',
  ideas:[
   {idea:'Grafice pentru prezentările tale',basis:'GraphMaster Pro: o aplicație web care transformă cifrele lipite în grafice cu linii, bare sau sectoare și le exportă ca imagini.',url:'https://github.com/rlvphotoart/graphmaster-pro'},
   {idea:'Verificări automate pe fișierele generate de echipamentele tale',basis:'Log Signal Validator: o aplicație desktop care găsește valori lipsă, greșite sau în afara limitelor și pauze de timp în loguri, offline, cu rapoarte PDF și Excel.',url:'https://github.com/rlvphotoart/AllTypeOfLogs'},
   {idea:'Ședințe zilnice și evidența sarcinilor echipei',basis:'Aplicații web mici pentru sarcini, blocaje și activitatea echipei, construite încercând moduri mai simple de a coordona o echipă.'},
   {idea:'Un asistent AI pentru software-ul folosit de echipa ta',basis:'CANalyzer 15 Assistant: un skill AI care ajută la scrierea și depanarea scripturilor de test și la analiza traseelor înregistrate pentru un instrument automotive specializat.',url:'https://github.com/rlvphotoart/canalyzer-15-assistant'},
   {idea:'Aplicații Android pentru verificări pe teren',basis:'IVI Security Lab: aplicații Android semnate pentru verificări controlate de autorizare Bluetooth pe sisteme infotainment auto, cu rapoarte de dovezi.',url:'https://github.com/rlvphotoart/ivi-security-lab'}
  ],
  stepsTitle:'Cum lucrăm împreună',
  steps:[
   {title:'Discuție',text:'Îmi spui cum merge treaba azi și unde se blochează. Pun întrebări până înțeleg rutina.'},
   {title:'Propunere',text:'Revin cu ce intră în proiect, un demo pe care îl poți încerca acolo unde ajută, un termen și un preț pentru situația ta.'},
   {title:'Construcție și verificare',text:'Construiesc în pași mici pe care îi poți încerca. Fiecare modificare e testată înainte să ajungă la tine.'},
   {title:'Lansare',text:'Produsul pornește sub numele tău, în paralel cu instrumentul actual dacă ai nevoie de o tranziție. Stabilim de la început cum arată mentenanța.'}
  ],
  formTitle:'Spune-mi despre proiectul tău',
  formIntro:'Câteva rânduri sunt de ajuns. Răspund pe email, de obicei în două zile lucrătoare.',
  fields:{name:'Numele tău',email:'Email',company:'Numele afacerii',companyHint:'Opțional',type:'De ce ai nevoie?',budget:'Bugetul pe care îl ai în minte',message:'Descrie proiectul',messageHint:'Cu ce se ocupă afacerea, ce ar trebui să rezolve software-ul și există un termen?'},
  types:['Programări și fidelizare pentru un salon','O platformă sau un marketplace','Un instrument intern sau o automatizare','O aplicație mobilă','Un dispozitiv sau un ecran conectat','Un CRM sau un flux de vânzare','Un site de prezentare','Altceva'],
  budgets:['Nu știu încă','Sub 5.000 lei','5.000 – 15.000 lei','15.000 – 35.000 lei','Peste 35.000 lei'],
  submit:'Trimite proiectul',
  privacy:'Formularul ajunge în căsuța mea de email prin FormSubmit. Folosesc datele tale doar ca să îți răspund.',
  altContact:'Preferi emailul? Scrie la',
  subject:'Proiect nou de pe radulucavictor.ro',
  sentTitle:'Mulțumesc, proiectul a fost trimis',
  sentText:'Îl citesc și îți răspund pe email, de obicei în două zile lucrătoare. Între timp poți răsfoi studiile de caz.',
  sentBack:'Înapoi la pagina pentru afaceri',
  homeLink:'Construiești ceva pentru afacerea ta? Vezi ce pot face',
  footerTitle:'Ai un proiect în minte?',footerText:'Scrie-mi sau folosește formularul de mai sus. Recrutorii găsesc CV-ul și experiența mea pe pagina principală.'
 }
};
