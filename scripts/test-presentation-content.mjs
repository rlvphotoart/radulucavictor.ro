// Contract: every published CV fact remains available in both generated languages.
// This checks content and link destinations, independent of presentation classes or screen counts.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(await readFile(resolve(root, 'content.json'), 'utf8'));
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—' };
function decode(value) {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, entity) => {
    if (entity[0] === '#') {
      const hex = entity[1]?.toLowerCase() === 'x';
      const point = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
      return point >= 0 && point <= 0x10ffff ? String.fromCodePoint(point) : whole;
    }
    return entities[entity.toLowerCase()] ?? whole;
  });
}
const normalize = value => decode(String(value ?? '')).normalize('NFC').replace(/\s+/gu, ' ').trim();
function textFromHtml(html) {
  return normalize(html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|head)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' '));
}
function tags(html, tag) {
  return [...html.matchAll(new RegExp(`<${tag}\\b([^>]*?)>`, 'gi'))].map(match => {
    const attributes = new Map();
    for (const attr of match[1].matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
      attributes.set(attr[1].toLowerCase(), decode(attr[2] ?? attr[3] ?? attr[4] ?? ''));
    }
    return attributes;
  });
}
const report = {};
for (const locale of ['en', 'ro']) {
  const c = data[locale];
  const filename = data.locales[locale];
  const html = await readFile(resolve(root, 'public', filename), 'utf8');
  const text = textFromHtml(html);
  const expected = [];
  const fact = (label, value) => {
    if (typeof value === 'string' && value.trim()) expected.push({ label, value: normalize(value) });
  };
  fact('identity', c.meta.name);
  fact('professional role', c.hero.role);
  fact('professional context', c.hero.context);
  c.hero.disciplines.forEach((value, i) => fact(`discipline ${i + 1}`, value));
  c.profile.paragraphs.forEach((value, i) => fact(`profile paragraph ${i + 1}`, value));
  c.profile.facts.forEach((entry, i) => {
    fact(`profile fact ${i + 1} label`, entry.label);
    fact(`profile fact ${i + 1} value`, entry.value);
  });
  c.scope.forEach((entry, i) => {
    fact(`scope ${i + 1} value`, entry.value);
    fact(`scope ${i + 1} meaning`, entry.label);
  });
  fact('experience qualification', c.experience.note);
  c.experience.roles.forEach((role, i) => {
    for (const key of ['name', 'company', 'date', 'location']) fact(`role ${i + 1} ${key}`, role[key]);
    role.bullets.forEach((value, j) => fact(`role ${i + 1} responsibility ${j + 1}`, value));
  });
  fact('project qualification', c.projectsSection.note);
  c.projects.forEach((project, i) => {
    for (const key of ['name', 'category', 'date', 'description', 'role', 'status', 'caption']) {
      fact(`project ${i + 1} ${key}`, project[key]);
    }
    project.tags.forEach((value, j) => fact(`project ${i + 1} technology ${j + 1}`, value));
  });
  fact('repository context', c.archive.text);
  c.archive.links.forEach((entry, i) => fact(`public repository ${i + 1}`, entry.name));
  c.education.items.forEach((entry, i) => {
    for (const key of ['name', 'place', 'date', 'grade', 'text', 'capstone']) fact(`education ${i + 1} ${key}`, entry[key]);
  });
  c.education.certificates.forEach((entry, i) => {
    for (const key of ['name', 'issuer', 'date']) fact(`certificate ${i + 1} ${key}`, entry[key]);
  });
  fact('skills summary', c.skills.summary);
  fact('skills qualification', c.skills.note);
  c.skills.groups.forEach((group, i) => {
    fact(`skill domain ${i + 1}`, group.name);
    fact(`skill domain ${i + 1} context`, group.context);
    group.items.forEach((value, j) => fact(`skill domain ${i + 1} item ${j + 1}`, value));
  });
  c.skills.additional.forEach((group, i) => {
    fact(`additional skill domain ${i + 1}`, group.name);
    group.items.forEach((value, j) => fact(`additional skill domain ${i + 1} item ${j + 1}`, value));
  });
  c.contact.links.forEach((entry, i) => {
    fact(`contact ${i + 1} label`, entry.label);
    fact(`contact ${i + 1} detail`, entry.detail);
  });
  const missing = expected.filter(({ value }) => !text.includes(value));
  assert.equal(missing.length, 0, `${locale}: missing CV facts: ${missing.map(({ label }) => label).join(', ')}`);

  const origin = data.deployment.customDomain + '/';
  const canonicalUrl = value => new URL(value, origin).href;
  const anchors = tags(html, 'a');
  const destinations = new Set(anchors.filter(a => a.has('href')).map(a => canonicalUrl(a.get('href'))));
  const expectedLinks = [...c.projects.filter(p => p.url).map(p => p.url), ...c.archive.links.map(p => p.url), ...c.contact.links.map(p => p.url)];
  expectedLinks.forEach((url, i) => assert(destinations.has(canonicalUrl(url)), `${locale}: missing public project/contact link ${i + 1}`));
  assert(anchors.some(a => a.has('download') && a.has('href') && canonicalUrl(a.get('href')) === canonicalUrl(c.links.cv)), `${locale}: the CV download must remain an actual downloadable link`);

  const images = tags(html, 'img');
  const portraits = images.filter(image => image.get('alt') === c.ui.portraitAlt && image.has('src'));
  assert(portraits.length > 0, `${locale}: the existing professional portrait must remain accessible by its descriptive alternative text`);
  assert(portraits.some(image => /(?:^|\/)portrait(?:[-.]|$)/i.test(new URL(image.get('src'), origin).pathname)), `${locale}: portrait alternative text must still identify a portrait asset`);
  await readFile(resolve(root, 'public', new URL(portraits[0].get('src'), origin).pathname.slice(1)));
  await readFile(resolve(root, 'public', new URL(c.links.cv, origin).pathname.slice(1)));
  report[locale] = { preserved_facts: expected.length, preserved_public_links: expectedLinks.length, roles: c.experience.roles.length, projects: c.projects.length, skills: c.skills.groups.reduce((sum, group) => sum + group.items.length, 0), portrait: true, cv_download: true };
}
console.log(JSON.stringify({ presentation_content: report, passed: true }, null, 2));
