// Reads unit and level names from the course files in the main kaizen repo and
// writes content/topics.json. Run only when courses change:
//   node tools/extract-topics.cjs /path/to/kaizen
const fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../../..'));
const X = require(path.join(root, 'node_modules/xlsx'));
const FILES = {
  physics: 'IGCSE/Physics/kaizen-physics-0625-mastery', chemistry: 'IGCSE/Chemistry/kaizen-chemistry-0620-mastery',
  biology: 'IGCSE/Biology/kaizen-biology-0610-mastery', maths: 'IGCSE/Mathematics/kaizen-math-4ma1-mastery',
  economics: 'IGCSE/Economics/kaizen-economics-0455-mastery', business: 'IGCSE/Business/kaizen-business-igcse-mastery',
  accounting: 'IGCSE/Accounting/kaizen-accounting-0452-mastery', 'computer-science': 'IGCSE/Computer Science/kaizen-computer-science-0478-mastery',
  'combined-science': 'IGCSE/Combined Science/kaizen-combined-sciences-0653', 'as-level-physics': 'AS Level/Physics/kaizen-physics-as-9702',
  sat: 'SAT/Digital SAT/kaizen-digital-sat',
  'bac-physics': 'Egyptian Baccalaureate/2nd Secondary - Physics (English)/kaizen-bac2-physics-en',
  'bac-business': 'Egyptian Baccalaureate/2nd Secondary - Business Administration (English)/kaizen-bac2-business-en',
  'bac-chemistry': 'Egyptian Baccalaureate/2nd Secondary - Chemistry (English)/kaizen-bac2-chemistry-en',
};
for (let g = 1; g <= 6; g++) for (const s of ['Math', 'Science', 'English']) FILES[`primary-${g}-${s}`] = `Primary/Grade ${g}/${s}/kaizen-${s.toLowerCase()}-primary-${g}`;
const skipUnit = /exam toolkit|mixed module/i;
const skip = /^reading (?!comp)|^mixed|spot the|drill|precise vocab|the as papers|data sheet|mark.?scheme|exam practice|exam toolkit|reading graphs|teaching|command word|common mistakes|toolkit|mixed practice|review|^written answers|^reading .* data$|^reading (data|financial)/i;
const out = {};
for (const [id, f] of Object.entries(FILES)) {
  const w = X.readFile(path.join(root, 'upload', f + '.xlsx'));
  const units = [];
  for (const r of X.utils.sheet_to_json(w.Sheets.Questions, { defval: '' })) {
    const title = String(r['Unit Title']).trim().replace(/^[BCP]\d+ /, ''), topic = String(r['Level Title']).trim().replace(/\s*(— )?\(?Part \d+\)?$/i, '').replace(/^[BCP]\d+(\.\d+)* /, '');
    if (!title || skipUnit.test(title)) continue;
    let u = units.find((x) => x.title === title && x.no === r['Unit #']);
    if (!u) units.push((u = { no: r['Unit #'], title, topics: [] }));
    if (topic && !skip.test(topic) && !u.topics.includes(topic)) u.topics.push(topic);
  }
  out[id] = units.map(({ title, topics }) => ({ title, topics }));
}
fs.writeFileSync(path.join(__dirname, '../content/topics.json'), JSON.stringify(out, null, 1));
