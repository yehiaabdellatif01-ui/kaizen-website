// Checks the built site: links, titles, descriptions, hreflang pairs, answer keys.
//   node tools/check-pages.cjs
const fs = require('fs'), path = require('path'), DIST = path.join(__dirname, '../dist'), SITE = 'https://thekaizenapp.com';
const bad = [], files = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith('.html')) files.push(p); } })(DIST);
const file = (u) => { const p = path.join(DIST, decodeURI(u.split(/[?#]/)[0])); return fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p; };
const titles = {}, len = (s) => [...s.replace(/&[a-z]+;/g, 'x')].length;
for (const f of files) {
  const h = fs.readFileSync(f, 'utf8'), rel = path.relative(DIST, f), dir = '/' + path.dirname(rel) + '/';
  for (const [, u] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:|#|tel:)/.test(u)) { if (!u.startsWith(SITE)) continue; }
    const t = u.startsWith(SITE) ? u.slice(SITE.length) || '/' : new URL(u, 'http://x' + dir).pathname;
    if (!fs.existsSync(file(t))) bad.push(`${rel}: broken link ${u}`);
  }
  if (!rel.startsWith('class')) for (const [, u] of h.matchAll(/(?:href|src)="([^"]*assets\/[^"]+\.(?:css|js))"/g)) bad.push(`${rel}: ${u} has no version stamp`);
  for (const [, id] of h.matchAll(/href="#([^"]+)"/g)) if (!h.includes(`id="${id}"`)) bad.push(`${rel}: missing #${id}`);
  if (/name="robots" content="noindex/.test(h) || rel.startsWith('class')) continue;
  const title = (h.match(/<title>(.*?)<\/title>/) || [])[1] || '', desc = (h.match(/name="description" content="([^"]*)"/) || [])[1] || '';
  if (!title || len(title) > 62) bad.push(`${rel}: title ${len(title)} chars`);
  if (len(desc) > 165) bad.push(`${rel}: description ${len(desc)} chars`);
  if (titles[title]) bad.push(`${rel}: same title as ${titles[title]}`); titles[title] = rel;
  if ((h.match(/<h1/g) || []).length !== 1) bad.push(`${rel}: h1 count`);
  for (const [, j] of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) try { JSON.parse(j); } catch { bad.push(`${rel}: bad JSON-LD`); }
  const canon = (h.match(/rel="canonical" href="([^"]*)"/) || [])[1];
  for (const [, l, u] of h.matchAll(/hreflang="(en|ar)" href="(https[^"]*)"/g)) if (u !== canon && !fs.readFileSync(file(u.slice(SITE.length)), 'utf8').includes(`href="${canon}" />`)) bad.push(`${rel}: ${l} page does not link back`);
}
if (/<script[^>]*src=/.test(fs.readFileSync(path.join(DIST, '404.html'), 'utf8'))) bad.push('404.html loads a script, so the host would ignore it');
const sets = [...require('../content/practice-science.cjs'), ...require('../content/practice-maths.cjs')], seen = new Set();
for (const t of sets) {
  let run = 0, last = -1;
  for (const [q, o, a] of t.qs) {
    if (o.length !== 4 || new Set(o).size !== 4 || !(a in o)) bad.push(`${t.slug}: options in "${q}"`);
    if (seen.has(q)) bad.push(`${t.slug}: repeated "${q}"`); seen.add(q);
    run = a === last ? run + 1 : 1; last = a; if (run > 2) bad.push(`${t.slug}: same letter 3 times`);
  }
}
console.log(bad.length ? bad.join('\n') : `OK: ${files.length} pages, ${seen.size} topic questions`);
process.exitCode = bad.length ? 1 : 0;
