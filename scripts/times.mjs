#!/usr/bin/env node
// Compare the planned time of finished phases with the time they really took, for writing the next plan.
// Usage: node times.mjs <folder that holds the plan folders, usually docs/plans>
// It reads every plan there and changes nothing. Waiting for the owner and long silences are not counted.
import fs from 'node:fs';
import path from 'node:path';
import { readRecord, worked } from './lib.mjs';

const root = process.argv[2];
if (!root || !fs.existsSync(root)) { console.error('Usage: node times.mjs <docs/plans>'); process.exit(2); }
const minutes = text => {
  // "30 min", "1 h", "1 h 30 min", "1.5 hours". For a range such as "20 to 30 min" the higher number counts.
  const h = /(\d+(?:\.\d+)?)\s*h/i.exec(text), m = [...text.matchAll(/(\d+)\s*min/gi)].pop();
  return Math.round((h ? h[1] * 60 : 0) + (m ? +m[1] : 0));
};
const middle = list => { const s = [...list].sort((a, b) => a - b), i = s.length >> 1; return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2; };
const rows = [];
for (const name of fs.readdirSync(root)) {
  const dir = path.join(root, name);
  if (!fs.existsSync(path.join(dir, 'plan.md'))) continue;
  const { plan, log } = readRecord(dir);
  for (const p of plan.phases) {
    const planned = minutes(p.expected), real = worked(log, p.id);
    if (p.status === 'completed' && p.kind !== 'gate' && planned && real) rows.push({ plan: name, id: p.id, kind: p.kind, planned, real });
  }
}
if (!rows.length) { console.log('No finished phase with a planned and a logged time yet. Estimate from the work itself.'); process.exit(0); }
rows.forEach(r => console.log(`${r.plan} ${r.id} ${r.kind}: planned ${r.planned} min, took ${r.real} min`));
console.log('');
for (const kind of ['build', 'test', 'publish']) {
  const of = rows.filter(r => r.kind === kind);
  if (of.length) console.log(`${kind}: ${of.length} finished, usually ${Math.round(middle(of.map(r => r.real)))} min, ${middle(of.map(r => r.real / r.planned)).toFixed(1)} times the planned time`);
}
console.log(rows.length < 3 ? 'Too few phases to rely on.' : 'Use the usual time of a similar phase first, and the factor only where nothing similar was done.');
