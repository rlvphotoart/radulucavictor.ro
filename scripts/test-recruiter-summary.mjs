import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const data=JSON.parse(await readFile(new URL('../content.json',import.meta.url),'utf8'));
const report={};
for(const [language,file] of [['en','index.html'],['ro','ro.html']]){
  const html=await readFile(new URL('../public/'+file,import.meta.url),'utf8');
  const template=html.match(/<template id="tour-summary">([\s\S]*?)<\/template>/)?.[1];
  assert.ok(template);
  const scenes=[...template.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)].map(m=>m[0]);
  assert.equal(scenes.length,8,'Exactly the eight requested sections');
  const holds=scenes.map(s=>Number(s.match(/data-hold="(\d+)"/)?.[1]));
  assert.ok(holds.every(n=>n>=8&&n<=18));assert.ok(holds.reduce((a,b)=>a+b,0)<=120);
  for(const text of [data[language].hero.nameFirst,data[language].hero.nameMain,'Akkodis'])assert.ok(scenes[0].includes(text),'Approved identity content retained');
  assert.ok(scenes[0].includes('assets/portrait-960.webp'));
  const companies=[...template.matchAll(/data-detail="(company-\d+)"/g)].map(m=>m[1]);
  assert.equal(companies.length,8);assert.equal(new Set(companies).size,8);
  assert.equal((scenes[1]+scenes[2]).match(/class="position-title"/g).length,9);
  assert.ok(scenes[1].includes('08/2023 – '+(language==='ro'?'prezent':'Present')));
  assert.ok(scenes[1].includes('04/2025'));
  const sceneCounts={education:(scenes[3].match(/data-detail="education-/g)||[]).length,projects:(scenes[4].match(/data-detail="project-/g)||[]).length,courses:(scenes[5].match(/data-detail="course-/g)||[]).length,skill_domains:(scenes[6].match(/data-detail="skills-/g)||[]).length};
  assert.deepEqual(sceneCounts,{education:2,projects:8,courses:data[language].education.certificates.length,skill_domains:6});
  assert.ok(scenes[6].includes('data-detail="ai-directions"'));
  const buttons=[...template.matchAll(/data-detail="([^"]+)"/g)].map(m=>m[1]);
  const details=[...html.matchAll(/<template data-detail-id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(details).size,25+data[language].education.certificates.length);for(const id of buttons)assert.ok(details.includes(id),'Every card has a detail record: '+id);
  const skillsTemplate=[...html.matchAll(/<template data-detail-id="skills-[^"]+">([\s\S]*?)<\/template>/g)].map(m=>m[1]).join('');
  for(const group of data[language].skills.groups)for(const skill of group.items){const escaped=skill.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');assert.ok(skillsTemplate.includes(escaped),'All59 listed skills retained in details');}
  assert.ok(scenes[7].includes('download'));
  report[language]={screens:8,company_groups:8,positions:9,...sceneCounts,clickable_records:buttons.length,detail_templates:details.length,hold_seconds:holds};
}
const b=await readFile(new URL('../public/assets/worker.glb',import.meta.url));assert.equal(b.subarray(0,4).toString(),'glTF');
const model=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());assert.ok(model.skins?.length);assert.equal(model.asset.extras.license,'MIT');assert.ok(b.length<2_000_000);
console.log(JSON.stringify({eight_scene_summary:report,rigged_3d_worker:true,passed:true},null,2));
