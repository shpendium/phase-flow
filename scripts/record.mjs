#!/usr/bin/env node
// Update the record of a plan in one step: the fields, the log line with the time from the clock, and the check.
// Usage: node record.mjs <plan folder> <command>
//   start P03                              mark a phase as started, with its date and base commit
//   resume P03 "why it goes on"            take up a phase that was interrupted, partial, or blocked, or that failed its check after it was completed
//   tick P03 2 "what was met"              tick one "Done when" item, or several: 2,3
//   finish P03 completed report.md --now "text" [--next P04] [--waiting "text"]
//                                          completed, partial, or blocked; the file holds the report's bullets
//   gate P04 "what the owner decided"      complete a step of the owner and record the decision
//   decide Q-001 "the decision"            answer a question: it moves to Decisions
//   now "where the plan stands" [--next P04] [--waiting "text"]   rewrite Now
//   log P03 finding "text"                 add one line to the log
//   add D|Q|T|C "text"                     add a decision, question, task, or plan change with the next free number
//   add F|I|R|K block.md                   add a finding or an owner check; the file starts with "### F-NEW · title" or "### K-NEW · P03 · title"
//   set F-007 "Decision" "approved"        change one field of a finding, phase, or check, or: set T-001 done · set C-001 approved
//                                          several fields that belong together: set F-007 Decision approved Phase P03 Status planned
//   set plan status published              change a value at the top of plan.md or findings.md
// A text that starts with @ is read from that file, which avoids trouble with quotes. Nothing is committed here.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { readRecord } from './lib.mjs';
import { check } from './check.mjs';

const [dir, cmd, ...rest] = process.argv.slice(2);
const stop = why => { console.error('Nothing was changed. ' + why); process.exit(2); };
if (!dir || !cmd || !fs.existsSync(dir)) {
  // The explanation at the top of this file is the help, so there is one text to keep right.
  const own = fs.readFileSync(process.argv[1], 'utf8').split(/\r?\n/), end = own.findIndex((l, i) => i && !l.startsWith('//'));
  stop('\n' + own.slice(2, end).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
}
const opt = {}, args = [];
for (let i = 0; i < rest.length; i++) if (/^--[a-z]+$/.test(rest[i])) opt[rest[i].slice(2)] = rest[++i] || ''; else args.push(rest[i]);
const text = v => { const t = v && v[0] === '@' ? (fs.existsSync(v.slice(1)) ? fs.readFileSync(v.slice(1), 'utf8') : stop(`The file ${v.slice(1)} does not exist.`)) : v || ''; return t.replace(/\r\n/g, '\n').trim(); };
const flat = v => text(v).replace(/\s*\n\s*/g, ' ');

const d = new Date(), p2 = n => String(n).padStart(2, '0');
const today = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, now = `${today} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
const { plan: P, findings: F } = readRecord(dir);

/* ---------- The files, kept in their own line endings ---------- */
const files = {};
const file = name => files[name] ||= (() => { const full = path.join(dir, name); if (!fs.existsSync(full)) stop(`${name} does not exist.`); const raw = fs.readFileSync(full, 'utf8'); return { full, crlf: raw.includes('\r\n'), L: raw.replace(/\r\n/g, '\n').split('\n') }; })();
// The lines of a part, from its heading up to the next heading of the same or a higher level.
function span(name, start, level) {
  const { L } = file(name), from = L.findIndex(l => (typeof start === 'string' ? l === start : start.test(l)));
  if (from < 0) return null;
  let to = from + 1, fenced = false;
  for (; to < L.length; to++) { if (L[to].startsWith('```')) fenced = !fenced; if (!fenced && /^#+ /.test(L[to]) && L[to].indexOf(' ') <= level) break; }
  return [from, to];
}
const item = (name, id) => span(name, new RegExp(`^### ${id} ·`), 3) || stop(`${id} is not in ${name}.`);
// Set "- Key: value" inside a range, up to the first sub-heading or paragraph; add the line when it is missing.
function put(name, [from, to], key, value) {
  const { L } = file(name); let last = from;
  for (let i = from + 1; i < to && !/^#### |^\*\*/.test(L[i]); i++) {
    if (!/^- /.test(L[i])) continue;
    last = i;
    if (L[i].toLowerCase().startsWith(`- ${key.toLowerCase()}:`)) { let n = 1; while (i + n < to && /^\s{2,}\S/.test(L[i + n])) n++; L.splice(i, n, `${L[i].slice(0, L[i].indexOf(':') + 1)}${value ? ' ' + value : ''}`); return; }
  }
  L.splice(last + 1, 0, `- ${key}: ${value}`);
}
const top = (name, key, value) => { const { L } = file(name), end = L.indexOf('---', 1), i = L.findIndex((l, n) => n && n < end && l.startsWith(key + ':')); if (i < 0) stop(`${name} has no "${key}" at the top.`); L[i] = `${key}: ${value}`; };
const add = (section, line) => { const r = span('plan.md', '## ' + section, 2) || stop(`plan.md has no section "${section}".`), { L } = file('plan.md'); let at = r[1]; while (at > r[0] + 1 && !L[at - 1].trim()) at--; L.splice(at, 0, ...(/^(-|\s*$)/.test(L[at - 1]) && at > r[0] + 1 ? [] : ['']), line); if (L[at + 1] !== undefined && /^#/.test(L[at + 1])) L.splice(at + 1, 0, ''); };
const log = (who, kind, what) => { const { L } = file('log.md'); while (L.length && !L[L.length - 1].trim()) L.pop(); L.push(`- ${now} · ${who} · ${kind} · ${what}`, ''); };
const phase = id => (P && P.phases.find(p => p.id === id)) || stop(`There is no phase ${id}.`);
const nextId = letter => { const all = Object.keys({ plan: 1, findings: 1 }).map(n => path.join(dir, n + '.md')).concat(path.join(dir, 'log.md')).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n'); return `${letter}-${String(Math.max(0, ...[...all.matchAll(new RegExp(`\\b${letter}-(\\d{3})\\b`, 'g'))].map(m => +m[1])) + 1).padStart(3, '0')}`; };
const git = (...a) => { const r = spawnSync('git', a, { cwd: path.resolve(dir), encoding: 'utf8' }); return r.status === 0 ? r.stdout.trim() : null; };
const nowPart = (key, value) => { const r = span('plan.md', '## Now', 2); put('plan.md', r, key, value); };
function nowText(value) {
  const [from, to] = span('plan.md', '## Now', 2), { L } = file('plan.md'); let a = from + 1; while (a < to && !L[a].trim()) a++;
  let b = a; while (b < to && L[b].trim() && !/^- /.test(L[b])) b++;
  L.splice(a, b - a, value, ...(L[b] && L[b].trim() ? [''] : []));
}
// The same status in the finding and in the coverage table.
function itemStatus(id, value) {
  put('findings.md', item('findings.md', id), 'Status', value);
  const { L } = file('plan.md'), i = L.findIndex(l => new RegExp(`^\\|\\s*${id}\\s*\\|`).test(l));
  if (i > -1) L[i] = L[i].replace(/\|[^|]*\|\s*$/, `| ${value} |`);
}

/* ---------- The commands ---------- */
const KINDS = ['start', 'checkpoint', 'commit', 'check', 'finding', 'question', 'decision', 'blocked', 'resumed', 'done'];
const done = [];
// The phase that comes next: the first one that can start now, before one that waits for an answer or for another phase.
function following(id, finished) {
  const left = P.phases.filter(x => x.id !== id && x.status !== 'completed'), over = x => P.phases.find(p => p.id === x)?.status === 'completed' || (finished && x === id);
  const ready = left.filter(x => x.depends.every(over)), waits = x => P.questions.some(q => !q.answer && q.phase === x.id);
  return (ready.find(x => !waits(x)) || ready[0] || left[0] || { id: 'none' }).id;
}
const DO = {
  start([id]) {
    const p = phase(id), open = p.depends.filter(x => phase(x).status !== 'completed');
    if (p.kind === 'gate') stop(`${id} is a step of the owner. Use: gate ${id} "what was decided".`);
    if (p.status !== 'not started') stop(`${id} is "${p.status}". Use resume.`);
    if (open.length) stop(`${id} depends on ${open.join(' and ')}, not completed yet.`);
    const running = P.phases.find(x => x.status === 'in progress'); if (running) stop(`${running.id} is in progress.`);
    const base = git('rev-parse', '--short', 'HEAD') || 'none', at = () => item('plan.md', id);
    put('plan.md', at(), 'Status', 'in progress'); put('plan.md', at(), 'Base commit', base); put('plan.md', at(), 'Started', today);
    if (P.fm.status !== 'in progress') top('plan.md', 'status', 'in progress');
    nowPart('Next', id); log(id, 'start', `${p.title}. Base commit ${base}.`); done.push(`${id} is in progress, base commit ${base}.`);
  },
  resume([id, why]) {
    const p = phase(id); if (!/in progress|partial|blocked|completed/.test(p.status) || p.kind === 'gate') stop(`${id} is "${p.status}".`); if (!why) stop('Say why it goes on.');
    put('plan.md', item('plan.md', id), 'Status', 'in progress'); if (P.fm.status !== 'in progress') top('plan.md', 'status', 'in progress');
    nowPart('Next', id); log(id, 'resumed', flat(why)); done.push(`${id} goes on. First unmet item: ${(p.doneWhen.find(x => !x.done) || { text: 'none' }).text}`);
  },
  tick([id, which, what]) {
    const p = phase(id), want = String(which).split(',').map(Number); if (!what) stop('Say what was met.');
    if (want.some(n => !p.doneWhen[n - 1])) stop(`${id} has ${p.doneWhen.length} "Done when" items: ${p.doneWhen.map((x, i) => `${i + 1}. ${x.text}`).join(' ')}`);
    const [from, to] = item('plan.md', id), { L } = file('plan.md'); let i = L.findIndex((l, n) => n > from && n < to && l === '#### Done when'), n = 0;
    for (i++; i < to && !/^#/.test(L[i]); i++) if (/^- \[[ xX]\] /.test(L[i]) && want.includes(++n)) L[i] = L[i].replace(/^- \[ \]/, '- [x]');
    log(id, 'checkpoint', flat(what)); done.push(`${id}: ${p.doneWhen.filter((x, j) => x.done || want.includes(j + 1)).length} of ${p.doneWhen.length} done.`);
  },
  finish([id, status, report]) {
    const p = phase(id); if (!['completed', 'partial', 'blocked'].includes(status)) stop('The status is completed, partial, or blocked.');
    if (!report || !fs.existsSync(report)) stop('Give the file with the report, the bullets as in assets/templates/plan.md.'); if (!opt.now) stop('Give the new text of Now with --now.');
    const open = p.doneWhen.map((x, i) => [i + 1, x]).filter(x => !x[1].done); if (status === 'completed' && open.length) stop(`Not ticked yet: ${open.map(x => `${x[0]}. ${x[1].text}`).join(' ')}`);
    const root = git('rev-parse', '--show-toplevel'), records = root && path.relative(fs.realpathSync(root), fs.realpathSync(path.dirname(path.resolve(dir)))).split(path.sep).join('/');
    const commits = root && p.baseCommit && p.baseCommit !== 'none' ? git('-C', root, 'log', '--reverse', '--format=%h', `${p.baseCommit}..HEAD`, '--', '.', ...(records ? [`:(exclude)${records}`] : [])) : null;
    const at = () => item('plan.md', id);
    const body = text('@' + report).split('\n').filter(l => l.trim() && !/^#/.test(l)), [from, to] = at(), s = file('plan.md').L.findIndex((l, n) => n > from && n < to && l === '#### Report');
    if (s < 0) stop(`${id} has no "#### Report".`);
    if (!body.some(l => /^- What changed:/i.test(l))) stop('The report starts with "- What changed:" and its lines.');
    file('plan.md').L.splice(s + 1, to - s - 1, '', ...body, '');
    put('plan.md', at(), 'Status', status); put('plan.md', at(), 'Finished', status === 'completed' ? today : '');
    if (commits != null) put('plan.md', at(), 'Commits', commits.split('\n').filter(Boolean).join(', ') || 'none'); else done.push('The commits could not be read. Write them with: set ' + id + ' Commits "…".');
    if (status === 'completed' && F) for (const c of P.coverage) {
      const f = F.findings.find(x => x.id === c.id); if (!f) continue;
      if (p.kind === 'build' && c.phase === id && f.status === 'planned') itemStatus(c.id, 'fixed');
      if (p.kind !== 'build' && c.testedIn === id && f.status === 'fixed') itemStatus(c.id, 'verified');
    }
    const left = P.phases.filter(x => x.id !== id && x.status !== 'completed'), next = opt.next || (status === 'completed' ? following(id, true) : id);
    top('plan.md', 'status', status === 'blocked' ? 'blocked' : status === 'completed' && left.length === 1 && left[0].kind === 'publish' ? 'ready to publish' : 'in progress');
    nowText(flat(opt.now)); nowPart('Next', next); nowPart('Waiting for owner', flat(opt.waiting) || 'none');
    log(id, status === 'blocked' ? 'blocked' : 'done', flat(opt.log) || `${status[0].toUpperCase() + status.slice(1)}. ${flat(opt.waiting) ? 'Waits for: ' + flat(opt.waiting) + '. ' : ''}Next: ${next}.`);
    done.push(`${id} is ${status}. Commits: ${commits ? commits.split('\n').join(', ') : 'none'}. Next: ${next}.`);
  },
  gate([id, what]) {
    const p = phase(id); if (p.kind !== 'gate') stop(`${id} is not a gate.`); if (!what) stop('Say what the owner decided.');
    const D = nextId('D'), [from, to] = item('plan.md', id), { L } = file('plan.md');
    for (let i = from; i < to; i++) L[i] = L[i].replace(/^- \[ \]/, '- [x]');
    put('plan.md', item('plan.md', id), 'Status', 'completed'); put('plan.md', item('plan.md', id), 'Finished', today);
    add('Decisions', `- ${D} · ${today} · ${flat(what)} · decided by the owner`); log('owner', 'decision', `${id}, ${D}: ${flat(what)}`);
    if (P.now.next === id) nowPart('Next', following(id, true)); done.push(`${id} is completed, recorded as ${D}.`);
  },
  decide([id, what]) {
    if (!/^Q-/.test(id || '') || !what) stop('Usage: decide Q-001 "the decision".');
    const { L } = file('plan.md'), i = L.findIndex(l => l.startsWith(`- ${id} ·`)); if (i < 0) stop(`${id} is not among the questions.`);
    let n = 1; while (/^\s{2,}\S/.test(L[i + n] || '')) n++; L.splice(i, n);
    const D = nextId('D'); add('Decisions', `- ${D} · ${today} · ${flat(what)} (${id}) · decided by the owner`); log('owner', 'decision', `${id}, ${D}: ${flat(what)}`); done.push(`${id} is answered, recorded as ${D}.`);
  },
  now([what]) {
    if (!what) stop('Say where the plan stands.'); if (opt.next && opt.next !== 'none') phase(opt.next);
    nowText(flat(what)); if (opt.next) nowPart('Next', opt.next); if (opt.waiting) nowPart('Waiting for owner', flat(opt.waiting)); done.push('Now is rewritten.');
  },
  log([who, kind, what]) { if (!KINDS.includes(kind)) stop(`The kinds are: ${KINDS.join(', ')}.`); if (!what) stop('Say what happened.'); log(who, kind, flat(what)); done.push('Logged.'); },
  add([letter, what]) {
    const place = { D: 'Decisions', Q: 'Questions for the owner', T: 'Owner tasks', C: 'Plan changes' }[letter];
    if (!/^[DQTCFIRK]$/.test(letter || '') || !what) stop('Usage: add D|Q|T|C "text", or add F|I|R|K block.md.');
    const id = nextId(letter);
    if (place) {
      const t = flat(what); if (letter === 'Q' && !/^P\d+ · .*Recommendation: .*Blocks: /.test(t)) stop('A question reads: P03 · the question · Recommendation: … · Blocks: …');
      if (letter === 'T' && !/Needed before: .*Claude can: /.test(t)) stop('A task reads: the task · Needed before: P05 · Claude can: …');
      add(place, letter === 'T' ? `- [ ] ${id} · ${t}` : letter === 'Q' ? `- ${id} · ${t.replace(/( · Answer:.*)?$/, ' · Answer:')}` : letter === 'C' ? `- ${id} · ${today} · ${t.replace(/( · (pending|approved|rejected))?$/, (m, s, v) => ` · ${v || 'pending'}`)}` : `- ${id} · ${today} · ${/ · (decided|chosen) by /.test(t) ? t : t + ' · chosen by the session'}`);
    } else {
      const b = text('@' + what.replace(/^@/, '')), name = letter === 'K' ? 'plan.md' : 'findings.md'; if (!b.startsWith(`### ${letter}-NEW ·`)) stop(`The file starts with "### ${letter}-NEW · …".`);
      const L = file(name).L, section = letter === 'K' ? '## Owner checks' : null, r = section && span(name, section, 2);
      // A finding goes after the last one, so a later round stays together.
      const last = section ? r[1] : (() => { let e = -1; L.forEach((l, i) => { if (/^### [FIR]-\d+ ·/.test(l)) e = span(name, l, 3)[1]; }); return e < 0 ? L.length : e; })();
      let at = last; while (at > 0 && !L[at - 1].trim()) at--; L.splice(at, last - at, '', ...b.replace(`${letter}-NEW`, id).split('\n'), '');
    }
    done.push(`Added ${id}.`);
  },
  set([id, key, value, ...more]) {
    if (id === 'plan' || id === 'findings') { top(id + '.md', key, flat(value)); done.push(`${id}.md: ${key} is ${flat(value)}.`); return; }
    if (/^T-/.test(id || '')) { const { L } = file('plan.md'), i = L.findIndex(l => new RegExp(`^- \\[[ xX]\\] ${id} ·`).test(l)); if (i < 0 || !/^(done|open)$/.test(key)) stop('Usage: set T-001 done.'); L[i] = L[i].replace(/^- \[[ xX]\]/, key === 'done' ? '- [x]' : '- [ ]'); }
    else if (/^C-/.test(id || '')) { const { L } = file('plan.md'), i = L.findIndex(l => l.startsWith(`- ${id} ·`)); if (i < 0 || !/^(approved|rejected|pending)$/.test(key)) stop('Usage: set C-001 approved.'); let e = i; while (/^\s{2,}\S/.test(L[e + 1] || '')) e++; L[e] = L[e].replace(/ · (pending|approved|rejected)[^·]*$/, '') + ` · ${key}`; }
    else {
      const name = /^[FIR]-/.test(id || '') ? 'findings.md' : /^(P\d|K-)/.test(id || '') ? 'plan.md' : stop('Usage: set F-007 "Decision" "approved".'); if (!key) stop('Name the field.'); if (more.length % 2) stop('Give a value for each field.');
      for (const [k, v] of [[key, value], ...more.flatMap((x, i) => (i % 2 ? [] : [[x, more[i + 1]]]))]) if (/^[FIR]-/.test(id) && /^status$/i.test(k) && P) itemStatus(id, flat(v)); else put(name, item(name, id), k, flat(v));
    }
    done.push(`${id} is changed.`);
  }
};
if (!Object.hasOwn(DO, cmd)) stop(`"${cmd}" is not a command. The commands are: ${Object.keys(DO).join(', ')}.`);
const before = check(dir).review;
DO[cmd](args);
for (const n of ['plan.md', 'findings.md']) if (files[n] || (n === 'plan.md' && P)) if (fs.existsSync(path.join(dir, n))) top(n, 'updated', today);
for (const f of Object.values(files)) fs.writeFileSync(f.full, f.L.join(f.crlf ? '\r\n' : '\n'));
const after = check(dir), fresh = after.review.filter(l => !before.includes(l));
console.log(done.join('\n'));
if (after.fail.length) { console.log('THE CHECK FAILS:'); after.fail.forEach(l => console.log('  - ' + l)); } else console.log(`The check passes${fresh.length ? ', with new review points:' : '.'}`);
fresh.forEach(l => console.log('  - ' + l));
process.exit(after.fail.length ? 1 : 0);
