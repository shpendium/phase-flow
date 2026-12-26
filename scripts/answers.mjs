#!/usr/bin/env node
// Tell which of the owner's answers on the page are new, and remember the ones already copied into the record.
// Usage: node answers.mjs <plan folder> <answers file>            list what is new; change nothing
//        node answers.mjs <plan folder> <answers file> --copied   remember every answer in the file as copied
// The answers file is what the artifact database tool saves for the collection "owner": one JSON object per line
// with id, data, and updatedAt. A JSON array of the same objects works too.
//
// An answer is copied once. After that the record is what counts, so a decision changed later in a session, or a
// check that was opened again, is never undone by an old answer that is still stored on the page.
// What was copied is kept in answers.json in the plan folder, and the page reads it from there.
import fs from 'node:fs';
import path from 'node:path';
import { readRecord, answerKey, readCopied } from './lib.mjs';

const [dir, file, flag] = process.argv.slice(2);
if (!dir || !file || !fs.existsSync(dir) || !fs.existsSync(file)) { console.error('Usage: node answers.mjs <plan folder> <answers file> [--copied]'); process.exit(2); }
const raw = fs.readFileSync(file, 'utf8').trim();
let docs;
try { docs = !raw ? [] : raw[0] === '[' ? JSON.parse(raw) : raw.split('\n').filter(l => l.trim()).map(l => JSON.parse(l)); }
catch (e) { console.error('The answers file could not be read: ' + e.message); process.exit(2); }
docs = docs.filter(d => d && d.id && d.data);
const copied = readCopied(dir);

if (flag === '--copied') {
  // Keep what was known before: an answer missing from this file was not necessarily deleted.
  for (const d of docs) copied[d.id] = answerKey(d.data);
  const sorted = Object.fromEntries(Object.keys(copied).sort().map(id => [id, copied[id]]));
  fs.writeFileSync(path.join(dir, 'answers.json'), JSON.stringify(sorted, null, 1) + '\n');
  console.log(`${docs.length} answers remembered as copied, in answers.json.`);
  process.exit(0);
}

const { findings: F, plan: P, log } = readRecord(dir);
const local = ms => { const d = new Date(ms), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
const words = t => String(t || '').replace(/\s+/g, ' ').trim();
// What the record holds for an ID now: [decision or tick, note].
const inRecord = id => {
  const by = list => (list || []).find(x => x.id === id);
  const f = by(F && F.findings), k = by(P && P.checks), q = by(P && P.questions), t = by(P && P.tasks), c = by(P && P.changes), m = by(P && P.messages), g = by(P && P.phases);
  if (f) return [f.decision, f.decisionNote]; if (k) return [k.decision, k.note]; if (q) return ['', q.answer];
  if (t) return [t.done ? 'done' : 'not done', '']; if (c) return [c.status, '']; if (m) return ['', m.text]; if (g) return [g.status === 'completed' ? 'approved' : 'pending', ''];
  return null;
};
const fresh = [], older = [];
for (const d of docs) {
  if (copied[d.id] === answerKey(d.data)) continue;
  const a = d.data, was = inRecord(d.id);
  const said = a.done != null ? (a.done ? 'done' : 'not done') : a.answer || '';
  // An answer to a question that was emptied again after it was copied: the owner took it back.
  const emptied = d.id in copied && a.done == null && !said && !a.note && was && words(was[1]);
  const agrees = was && !emptied && (!said || said === was[0]) && (!a.note || words(was[1]).includes(words(a.note)));
  if (agrees) continue;
  const when = d.updatedAt ? local(d.updatedAt) : words(a.updated);
  // An answer from before answers.json existed: a later log line about the same item means the record may be newer.
  const later = !(d.id in copied) && when ? log.filter(l => l.when > when && new RegExp('\\b' + d.id + '\\b').test(l.text)).pop() : null;
  const line = `${d.id} · ${when || 'no time'} · ${[said, words(a.note) && 'note: ' + words(a.note)].filter(Boolean).join(' · ') || 'empty'}\n      in the record: ${was ? [was[0], words(was[1]) && 'note: ' + words(was[1])].filter(Boolean).join(' · ') || 'no answer' : 'not there'}`;
  if (later) older.push(line + `\n      later in the log: ${later.when} · ${later.text.slice(0, 160)}`); else fresh.push(line);
}
if (fresh.length) { console.log(`NEW (${fresh.length}): copy these into the record.`); fresh.forEach(l => console.log('  - ' + l)); }
if (older.length) { console.log(`COMPARE (${older.length}): the log has a later line about these. The newest one counts.`); older.forEach(l => console.log('  - ' + l)); }
if (!fresh.length && !older.length) console.log(`Nothing new: ${docs.length} answers on the page, all in the record.`);
