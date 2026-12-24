// node apply-fixes.js catalog.json warsha-catalog-fixes.json [--write]
const fs = require('fs');
const [,, catPath, fixPath, flag] = process.argv;
if (!catPath || !fixPath) { console.error('usage: node apply-fixes.js catalog.json warsha-catalog-fixes.json [--write]'); process.exit(1); }
const cat = JSON.parse(fs.readFileSync(catPath, 'utf8'));
const { changes } = JSON.parse(fs.readFileSync(fixPath, 'utf8'));
const byId = new Map(cat.map(t => [t.id, t]));
const upd = [], rem = [], skip = [];
for (const c of changes) {
  const t = byId.get(c.id);
  if (!t) { skip.push(`${c.id} ${c.name}: مش موجود`); continue; }
  if (t.url !== c.url) { skip.push(`${c.id} ${c.name}: اللينك في الملف اتغيّر قبل كده (${t.url})`); continue; }
  if (c.action === 'update') { t.url = c.proposed_url; upd.push(`${c.id} ${c.name}: ${c.url} -> ${c.proposed_url}`); }
  else if (c.action === 'remove') { rem.push(`${c.id} ${c.name}: اتشال (${c.url})`); t.__del = true; }
}
const out = cat.filter(t => !t.__del);
for (const t of out) delete t.__del;
console.log(`تعديل ${upd.length} · حذف ${rem.length} · متخطّى ${skip.length} · العدد ${cat.length} -> ${out.length}`);
[...upd, ...rem].forEach(l => console.log('  ' + l));
skip.forEach(l => console.log('  ! ' + l));
if (flag === '--write') { fs.writeFileSync(catPath, JSON.stringify(out)); console.log('اتكتب ' + catPath); }
else console.log('(dry run — ضيف --write عشان يتكتب)');
