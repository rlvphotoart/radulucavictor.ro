// Public repository status checked on 8 November 2026; PR #1 remains a draft.
export const canalyzerArticle = {
  en: {
    slug: 'canalyzer-15-assistant',
    published: '2026-11-08',
    modified: '2026-11-17',
    eyebrow: 'Engineering note · Automotive / Applied AI',
    title: 'CANalyzer 15 Assistant: a reusable AI skill for evidence-based bench validation',
    description: 'A reusable AI skill for CANalyzer 15 CAPL and trace workflows, with explicit timing criteria, evidence limits and a proposed offline CSV checker.',
    intro: 'Automotive validation starts with a precise requirement, a known environment and enough evidence to support the result. I published CANalyzer 15 Assistant to make that preparation more consistent.',
    sections: [
      {heading: 'From a requirement to a check', paragraphs: [
        'CANalyzer 15 Assistant is a reusable AI skill for file-based work around Vector CANalyzer 15: CAPL drafting and debugging, trace interpretation, signal checks, timing requirements, Measurement Setup, filters, logging and replay. The public repository contains the skill, installation instructions, selected MIT-licensed Vector CAPL references and a synthetic timing example.',
        '“Response within 500 ms” sounds clear until the details matter. Does the window start on a rising edge? Must the response transition to 1, or is an already-high value acceptable? Is 500 ms inclusive? What happens if the capture ends before the deadline?',
        'The skill asks the assistant to establish those semantics before producing a verdict. Channel and frame identity, timestamp units, signal scaling, invalid values and database provenance stay part of the analysis. Symbolic decoding needs a matching DBC/ARXML or an explicit mapping; an identifier and payload alone do not establish a signal’s meaning.',
        'For CAPL, the exact service pack, license variant, installed bus options and program context matter. Generated code stays uncompiled until checked in the target installation. Newer documentation is a reference, not proof that an API exists in CANalyzer 15.'
      ]},
      {heading: 'Why Inconclusive matters', paragraphs: [
        'The synthetic example requires a response transition from 0 to 1 within 500 ms after each trigger rising edge, inclusive. It contains four checks:',
        'A capture that ends before the deadline cannot establish that the response failed to arrive within the required window. Separating missing evidence from a measured failure keeps the report useful for engineering decisions.'
      ], bullets: [
        '320 ms: Pass.',
        '500 ms: Pass at the inclusive boundary.',
        '600 ms: Fail, because the 500 ms deadline expired.',
        'Only 200 ms captured after the final trigger: Inconclusive.'
      ]},
      {heading: 'Making the analysis repeatable', paragraphs: [
        'A follow-up implementation is available in draft pull request #1. It adds a Python checker for a narrowly defined CSV format containing decoded binary trigger and response states. It uses exact decimal comparisons and produces per-trigger JSON evidence.',
        'The checker requires an explicit assertion that every signal change is recorded, values remain valid between rows and there are no capture gaps. Periodic samples or exports of unknown completeness do not satisfy that contract. Overlapping trigger windows are rejected rather than assigned an arbitrary interpretation.',
        'Its 15 regression tests passed on Python 3.13.9, and it reproduced the synthetic example’s two Pass, one Fail and one Inconclusive outcomes. These are software checks against synthetic data; they do not establish physical bench performance. As of 8 November 2026, the checker is proposed in the draft PR and is not part of main.'
      ]},
      {heading: 'Compatibility and scope', paragraphs: [
        'This is an independent project, not an official Vector product. It includes selected MIT-licensed references from Vector’s CANoe AI Package 1.0.2, with attribution and license notices preserved.',
        'The official CANoe AI Package MCP integration requires CANoe 20 SP2 or later. This skill does not bring that integration to CANalyzer 15 and does not directly control CANalyzer or the bench. CANalyzer 15 SP5 is the intended, user-reported environment; runtime compatibility has not been bench-tested, and my installed license variant still needs confirmation.',
        'The next useful validation step is to confirm the Windows installation and license, compile a small observation-only CAPL check in that environment, and compare known positive and negative scenarios with captured evidence.'
      ]},
      {heading: 'Review and reuse', paragraphs: [
        'The CAN Timing and Validation Reporting Kit on Agensi groups CANalyzer 15 Assistant with two companion skills for measuring trigger-to-response latency from decoded CSV and preparing a requirement-linked validation report.',
        'The repository is public for review and reuse. Follow its installation instructions to copy the complete skill folder into the assistant’s configured discovery location. GitHub publication alone does not install the skill or create an application connection.',
        'Compatibility reports should identify the exact version and variant and use synthetic or authorized sanitized inputs. Customer databases, traces, configurations, VINs and credentials should stay out of public issues.'
      ]}
    ],
    links: [
      {label: 'CANalyzer 15 Assistant — source and installation', url: 'https://github.com/rlvphotoart/canalyzer-15-assistant'},
      {label: 'CAN Timing and Validation Reporting Kit on Agensi', url: 'https://www.agensi.io/bundles/can-timing-and-validation-reporting-kit'},
      {label: 'Draft PR #1 — offline timing checker', url: 'https://github.com/rlvphotoart/canalyzer-15-assistant/pull/1'},
      {label: 'Synthetic timing example', url: 'https://github.com/rlvphotoart/canalyzer-15-assistant/blob/main/examples/timing-check.md'},
      {label: 'Compatibility, provenance and official Vector links', url: 'https://github.com/rlvphotoart/canalyzer-15-assistant/blob/main/skills/canalyzer-15-assistant/references/compatibility.md'}
    ]
  },
  ro: {
    slug: 'canalyzer-15-assistant',
    published: '2026-11-08',
    modified: '2026-11-17',
    eyebrow: 'Notă tehnică · Automotive / AI aplicat',
    title: 'CANalyzer 15 Assistant: un skill AI reutilizabil pentru validare pe banc bazată pe dovezi',
    description: 'Un skill AI reutilizabil pentru CAPL și analiza capturilor în CANalyzer 15, cu criterii temporale explicite, limite ale dovezilor și un verificator CSV offline propus.',
    intro: 'Validarea automotive începe cu o cerință precisă, un mediu cunoscut și dovezi suficiente pentru a susține rezultatul. Am publicat CANalyzer 15 Assistant pentru a face această pregătire mai consecventă.',
    sections: [
      {heading: 'De la cerință la verificare', paragraphs: [
        'CANalyzer 15 Assistant este un skill AI reutilizabil pentru lucrul pe fișiere în contextul Vector CANalyzer 15: redactare și depanare CAPL, interpretarea capturilor, verificarea semnalelor, cerințe temporale, Measurement Setup, filtre, înregistrare și redare. Repository-ul public conține skill-ul, instrucțiuni de instalare, referințe Vector CAPL selectate și licențiate MIT și un exemplu sintetic de verificare temporală.',
        '„Răspuns în 500 ms” pare clar până când contează detaliile. Fereastra începe la un front crescător? Răspunsul trebuie să treacă la 1 sau este acceptabilă o valoare deja egală cu 1? Limita de 500 ms este inclusivă? Ce se întâmplă dacă înregistrarea se termină înaintea termenului?',
        'Skill-ul cere asistentului să stabilească aceste reguli înainte de verdict. Canalul și identitatea cadrului, unitățile temporale, scalarea semnalelor, valorile invalide și proveniența bazei de date rămân parte din analiză. Decodarea simbolică necesită un DBC/ARXML corespunzător sau o mapare explicită; identificatorul și octeții unui cadru nu stabilesc singuri semnificația unui semnal.',
        'Pentru CAPL contează service pack-ul exact, varianta licenței, opțiunile de magistrală instalate și contextul programului. Codul generat rămâne necompilat până la verificarea în instalarea țintă. Documentația mai nouă este o referință, nu dovada că un API există în CANalyzer 15.'
      ]},
      {heading: 'De ce contează rezultatul Inconclusive', paragraphs: [
        'Exemplul sintetic cere ca răspunsul să treacă de la 0 la 1 în maximum 500 ms după fiecare front crescător al semnalului de declanșare, inclusiv la limită. Conține patru verificări:',
        'O înregistrare care se termină înaintea termenului nu poate demonstra că răspunsul nu a apărut în intervalul cerut. Separarea dovezilor lipsă de o neconformitate măsurată păstrează utilitatea raportului pentru deciziile tehnice.'
      ], bullets: [
        '320 ms: Pass.',
        '500 ms: Pass la limita inclusivă.',
        '600 ms: Fail, deoarece termenul de 500 ms a expirat.',
        'Doar 200 ms înregistrați după ultima declanșare: Inconclusive.'
      ]},
      {heading: 'O analiză reproductibilă', paragraphs: [
        'O implementare suplimentară este disponibilă în pull request-ul #1, aflat în stadiul draft. Adaugă un verificator Python pentru un format CSV strict definit, cu stările binare decodate ale semnalelor de declanșare și răspuns. Folosește comparații zecimale exacte și produce dovezi JSON pentru fiecare declanșare.',
        'Verificatorul cere confirmarea explicită că fiecare schimbare de semnal este înregistrată, valorile rămân valide între rânduri și nu există goluri în captură. Eșantioanele periodice sau exporturile a căror completitudine este necunoscută nu îndeplinesc acest contract. Ferestrele de declanșare suprapuse sunt respinse, fără a li se atribui o interpretare arbitrară.',
        'Cele 15 teste de regresie au trecut pe Python 3.13.9, iar verificatorul a reprodus cele două rezultate Pass, un Fail și un Inconclusive din exemplul sintetic. Acestea sunt verificări software pe date sintetice și nu demonstrează performanța pe un banc fizic. La 8 noiembrie 2026, verificatorul este propus în PR-ul draft și nu face parte din main.'
      ]},
      {heading: 'Compatibilitate și limite', paragraphs: [
        'Acesta este un proiect independent, nu un produs oficial Vector. Include referințe selectate și licențiate MIT din CANoe AI Package 1.0.2 de la Vector, cu atribuirea și notificările de licență păstrate.',
        'Integrarea MCP oficială CANoe AI Package necesită CANoe 20 SP2 sau o versiune ulterioară. Skill-ul nu aduce această integrare în CANalyzer 15 și nu controlează direct CANalyzer sau bancul. CANalyzer 15 SP5 este mediul vizat, raportat de utilizator; compatibilitatea la execuție nu a fost testată pe banc, iar varianta licenței mele instalate trebuie încă verificată.',
        'Următorul pas util este confirmarea instalării Windows și a licenței, compilarea unei mici verificări CAPL exclusiv de observare în acel mediu și compararea unor scenarii pozitive și negative cunoscute cu dovezile înregistrate.'
      ]},
      {heading: 'Revizuire și reutilizare', paragraphs: [
        'Pachetul CAN Timing and Validation Reporting Kit de pe Agensi grupează CANalyzer 15 Assistant cu două skill-uri complementare pentru măsurarea latenței dintre declanșare și răspuns dintr-un CSV decodat și pregătirea unui raport de validare care leagă rezultatele de cerințe.',
        'Repository-ul este public pentru revizuire și reutilizare. Instrucțiunile de instalare explică unde se copiază folderul complet al skill-ului pentru a fi descoperit de asistent. Publicarea pe GitHub nu instalează singură skill-ul și nu creează o conexiune cu aplicația.',
        'Rapoartele de compatibilitate trebuie să identifice versiunea și varianta exacte și să folosească date sintetice sau autorizate și anonimizate. Bazele de date, capturile și configurațiile clienților, VIN-urile și credențialele nu trebuie incluse în issue-uri publice.'
      ]}
    ],
    links: [
      {label: 'CANalyzer 15 Assistant — surse și instalare', url: 'https://github.com/rlvphotoart/canalyzer-15-assistant'},
      {label: 'CAN Timing and Validation Reporting Kit pe Agensi', url: 'https://www.agensi.io/bundles/can-timing-and-validation-reporting-kit'},
      {label: 'PR #1 în stadiul draft — verificator temporal offline', url: 'https://github.com/rlvphotoart/canalyzer-15-assistant/pull/1'},
      {label: 'Exemplul sintetic de verificare temporală', url: 'https://github.com/rlvphotoart/canalyzer-15-assistant/blob/main/examples/timing-check.md'},
      {label: 'Compatibilitate, proveniență și linkuri oficiale Vector', url: 'https://github.com/rlvphotoart/canalyzer-15-assistant/blob/main/skills/canalyzer-15-assistant/references/compatibility.md'}
    ]
  }
};
