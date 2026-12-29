#!/usr/bin/env node
// Tell which of the owner's answers on the page are new, and remember the ones already copied into the record.
// Usage: node answers.mjs <plan folder> <answers file>            list what is new; change nothing
//        node answers.mjs <plan folder> <answers file> --apply    copy every clear answer into the record, and list what is left to do
//        node answers.mjs <plan folder> <answers file> --copied   remember every answer in the file as copied
// The answers file is what the artifact database tool saves for the collection "owner": one JSON object per line
// with id, data, and updatedAt. A JSON array of the same objects works too.
//
// An answer is copied once. After that the record is what counts, so a decision changed later in a session, or a
// check that was opened again, is never undone by an old answer that is still stored on the page.
// What was copied is kept in answers.json in the plan folder, and the page reads it from there.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readRecord, answerKey, readCopied } from './lib.mjs';

const [dir, file, flag] = process.argv.slice(2);
if (!dir || !file || !fs.existsSync(dir) || !fs.existsSync(file)) { console.error('Usage: node answers.mjs <plan folder> <answers file> [--apply | --copied]'); process.exit(2); }
const raw = fs.readFileSync(file, 'utf8').trim();
let docs;
try { docs = !raw ? [] : raw[0] === '[' ? JSON.parse(raw) : raw.split('\n').filter(l => l.trim()).map(l => JSON.parse(l)); }
catch (e) { console.error('The answers file could not be read: ' + e.message); process.exit(2); }
docs = docs.filter(d => d && d.id && d.data);
const copied = readCopied(dir);
// The database tool returns 100 documents unless it is asked for more, and a large plan has more answers than that.
if (docs.length === 100) console.log('CAREFUL: the file holds exactly 100 answers, so it was probably cut off. Read the collection again with limit 1000.');

// Keep what was known before: an answer missing from this file was not necessarily deleted.
function remember(list) {
  for (const d of list) copied[d.id] = answerKey(d.data);
  fs.writeFileSync(path.join(dir, 'answers.json'), JSON.stringify(Object.fromEntries(Object.keys(copied).sort().map(id => [id, copied[id]])), null, 1) + '\n');
}

if (flag === '--copied') {
  remember(docs);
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
const fresh = [], older = [], items = [];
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
  if (later) older.push(line + `\n      later in the log: ${later.when} · ${later.text.slice(0, 160)}`); else { fresh.push(line); items.push({ d, said, line, taken: !!emptied || (!said && !a.note), day: (when || '').slice(0, 10), at: d.updatedAt || a.updated || '' }); }
}
if (flag === '--apply') {
  // Each answer goes through record.mjs, so the fields, the log, and the check stay together. What needs judgment is left to the session.
  const tool = path.join(path.dirname(fileURLToPath(import.meta.url)), 'record.mjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-flow-apply-'));
  const say = s => { const f = path.join(tmp, 'text.txt'); fs.writeFileSync(f, s); return '@' + f; };
  let why = '';
  const rec = (...args) => { const r = spawnSync(process.execPath, [tool, dir, ...args], { encoding: 'utf8' }); if (r.status === 2) why = (r.stderr || '').replace('Nothing was changed. ', '').trim(); return r.status !== 2; };
  const applied = [], todo = [];
  for (const x of items.sort((p, q) => (p.at < q.at ? -1 : 1))) {
    const { id, data: a } = x.d, note = String(a.note || '').trim(), kind = id[0], was = inRecord(id); why = '';
    const log = what => rec('log', 'owner', 'decision', say(`${id}: ${what}${note ? '. ' + words(note) : ''}`));
    let ok = false, next = '';
    if (x.taken) next = 'the owner took this answer back: open the item again';
    else if (kind === 'M') { ok = rec('message', id, say(note)); next = `deal with it, then: set ${id} Handled "what was done"`; }
    else if (!was) next = 'the record has no open item with this ID: compare it with the decisions';
    else if (/[FIR]/.test(kind)) {
      const f = F.findings.find(f => f.id === id), dated = say([x.day, words(note)].filter(Boolean).join(' · '));
      if (x.said && x.said !== 'approved' && f.phase) next = `it is planned in ${f.phase}: take it out of the plan first`;
      else {
        ok = rec('set', id, ...(x.said ? ['Decision', x.said] : []), 'Decision note', dated, ...(x.said === 'rejected' || x.said === 'deferred' ? ['Status', x.said] : x.said && /^(rejected|deferred)$/.test(f.status) ? ['Status', 'open'] : [])) && log(x.said ? x.said + ' on the page' : 'a note on the page');
        if (x.said === 'approved' && P && !f.phase) next = `give it a place: place ${id} <phase> <test phase>`; else if (x.said === 'discuss' || !x.said) next = 'answer the note in the report';
      }
    }
    else if (kind === 'K') { ok = rec('set', id, ...(x.said ? ['Decision', x.said] : []), 'Note', say(note)) && log(x.said ? (x.said === 'change' ? 'change wanted' : x.said) + ' on the page' : 'a note on the page'); next = x.said === 'change' ? 'make the change, or propose it' : x.said ? '' : 'answer the note in the report'; }
    else if (kind === 'Q') { ok = rec('decide', id, say(note)); next = ''; }
    else if (kind === 'T') ok = rec('set', id, a.done ? 'done' : 'open') && log(a.done ? 'done, says the page' : 'open again');
    else if (kind === 'C' && /^(approved|rejected)$/.test(x.said)) { ok = rec('set', id, x.said) && log(x.said + ' on the page'); next = x.said === 'approved' ? 'apply it to the plan' : ''; }
    else if (kind === 'P' && x.said === 'approved' && note) ok = rec('gate', id, say(note));
    else if (kind === 'P' && x.said === 'approved') next = `confirmed without a word: when it asks for a choice, ask which; otherwise: gate ${id} "confirmed on the page"`;
    else next = 'answer the note in the report';
    if (ok) applied.push(x);
    if (!ok || next) todo.push(`${x.line.split('\n')[0]}\n      ${ok ? 'copied; ' : 'NOT copied; '}${next || why}`);
  }
  if (applied.length) remember(applied.map(x => x.d));
  fs.rmSync(tmp, { recursive: true, force: true });
  if (applied.length) console.log(`COPIED (${applied.length}): ${applied.map(x => `${x.d.id}${x.said ? ' ' + x.said : ''}`).join(', ')}.`);
  if (todo.length) { console.log(`TO DO (${todo.length}): these need you. When one that says "NOT copied" is dealt with, run this script with --copied.`); todo.forEach(l => console.log('  - ' + l)); }
}
else if (fresh.length) { console.log(`NEW (${fresh.length}): copy these into the record.`); fresh.forEach(l => console.log('  - ' + l)); }
if (older.length) { console.log(`COMPARE (${older.length}): the log has a later line about these. The newest one counts.`); older.forEach(l => console.log('  - ' + l)); }
if (!fresh.length && !older.length) console.log(`Nothing new: ${docs.length} answers on the page, all in the record.`);
