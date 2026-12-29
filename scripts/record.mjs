#!/usr/bin/env node
// Update the record of a plan in one step: the fields, the log line with the time from the clock, and the check.
// Usage: node record.mjs <plan folder> <command>
//   start P03 [--allow "why"]              mark a phase as started, with its date and base commit. It refuses the wrong branch and
//                                          uncommitted files; --allow is for files the owner said belong to this work
//   resume P03 "why it goes on"            take up a phase that was interrupted, partial, or blocked, or that failed its check after it was completed
//   tick P03 2 "what was met"              tick one "Done when" item, or several: 2,3
//   finish P03 completed report.md --now "text" [--next P04] [--waiting "text"]
//                                          completed, partial, or blocked; the file holds the report's bullets. The publish phase
//                                          closes the plan: its status becomes "published"
//   gate P04 "what the owner decided"      complete a step of the owner and record the decision
//   decide Q-001 "the decision"            answer a question: it moves to Decisions
//   now "where the plan stands" [--next P04] [--waiting "text"]   rewrite Now
//   log P03 finding "text"                 add one line to the log
//   add D|Q|T|C "text"                     add a decision, question, task, or plan change with the next free number
//   add H "what to open and what to expect"  add a check by hand on the live product, for after the release
//   add F|I|R|K block.md                   add a finding or an owner check; the file starts with "### F-NEW · title" or "### K-NEW · P03 · title".
//                                          A picture is named by the path where it lies now: it is copied to pictures/ under the check's number
//   set F-007 "Decision" "approved"        change one field of a finding, phase, or check, or: set T-001 done · set H-001 done · set C-001 approved
//                                          several fields that belong together: set F-007 Decision approved Phase P03 Status planned
//   set M-123 Handled "what was done"      say what became of a message of the owner
//   set plan round 2                       change a value at the top of plan.md or findings.md
//   place F-007 P05 P07 [--approved "the owner's words"]
//                                          give an approved item its phase and the phase that tests it, everywhere that is written;
//                                          --approved also records the approval, when the owner has just given it
//   replace P03 "old text" "new text"      correct a text in a phase, finding, check, question, task, or any other item, or in: now, facts, rules
//   message M-123 "the words"              copy a message of the owner
//   check                                  run the check and change nothing
//   form F|I|R|K|Q|T|C|H|report            print an empty form to fill in; nothing is changed
//   save "Plan: P03 completed" [--trailer "text"] [--push]
//                                          delete the built page and commit the record and nothing else; --push also pushes the plan's branch
//   keep <main folder>                     copy a record that git does not hold to the project's main folder, before a separate folder is removed
// --page after a command that changes the record also builds the page, when the check passes.
// A text that starts with @ is read from that file, which avoids trouble with quotes. Only "save" commits.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readRecord, copyTools } from './lib.mjs';
import { check } from './check.mjs';

const [dir, cmd, ...rest] = process.argv.slice(2);
const stop = why => { console.error('Nothing was changed. ' + why); process.exit(2); };
if (!dir || !cmd || !fs.existsSync(dir)) {
  // The explanation at the top of this file is the help, so there is one text to keep right.
  const own = fs.readFileSync(process.argv[1], 'utf8').split(/\r?\n/), end = own.findIndex((l, i) => i && !l.startsWith('//'));
  stop('\n' + own.slice(2, end).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
}
const opt = {}, args = [];
for (let i = 0; i < rest.length; i++) if (/^--(page|push)$/.test(rest[i])) opt[rest[i].slice(2)] = true; else if (/^--[a-z]+$/.test(rest[i])) opt[rest[i].slice(2)] = rest[++i] || ''; else args.push(rest[i]);
const text = v => { const t = v && v[0] === '@' ? (fs.existsSync(v.slice(1)) ? fs.readFileSync(v.slice(1), 'utf8') : stop(`The file ${v.slice(1)} does not exist.`)) : v || ''; return t.replace(/\r\n/g, '\n').trim(); };
const flat = v => text(v).replace(/\s*\n\s*/g, ' ');

const d = new Date(), p2 = n => String(n).padStart(2, '0');
const today = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, now = `${today} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
const record = readRecord(dir), { plan: P, findings: F } = record;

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
const add = (section, line) => {
  const r = span('plan.md', '## ' + section, 2) || stop(`plan.md has no section "${section}".`), { L } = file('plan.md');
  let at = r[1]; while (at > r[0] + 1 && !L[at - 1].trim()) at--;
  const rows = [...(/^(- |\s)/.test(L[at - 1]) && at > r[0] + 1 ? [] : ['']), ...line.split('\n')], end = at + rows.length;
  L.splice(at, 0, ...rows); if (L[end] !== undefined && /^#/.test(L[end])) L.splice(end, 0, '');
};
// The lines of a one-line item such as a question or a task, with the lines that continue it.
function lineItem(id) {
  const { L } = file('plan.md'), from = L.findIndex(l => new RegExp(`^- (\\[[ xX]\\] )?${id} ·`).test(l)); if (from < 0) stop(`${id} is not in plan.md.`);
  let to = from + 1; while (/^\s{2,}\S/.test(L[to] || '')) to++;
  return [from, to];
}
const log = (who, kind, what) => { const { L } = file('log.md'); while (L.length && !L[L.length - 1].trim()) L.pop(); L.push(`- ${now} · ${who} · ${kind} · ${what}`, ''); };
const phase = id => (P && P.phases.find(p => p.id === id)) || stop(`There is no phase ${id}.`);
const nextId = letter => { const all = Object.keys({ plan: 1, findings: 1 }).map(n => path.join(dir, n + '.md')).concat(path.join(dir, 'log.md')).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n'); return `${letter}-${String(Math.max(0, ...[...all.matchAll(new RegExp(`\\b${letter}-(\\d{3})\\b`, 'g'))].map(m => +m[1])) + 1).padStart(3, '0')}`; };
const git = (...a) => { const r = spawnSync('git', a, { cwd: path.resolve(dir), encoding: 'utf8' }); return r.status === 0 ? r.stdout.trim() : null; };
// Where the plans live, as git names it: these files are the record and not the product.
// "native" also resolves the short names of Windows, such as RUNNER~1, which git writes out in full.
const records = () => { const root = git('rev-parse', '--show-toplevel'); return root ? { root, at: path.relative(fs.realpathSync.native(root), fs.realpathSync.native(path.dirname(path.resolve(dir)))).split(path.sep).join('/') } : null; };
const otherChanges = () => { const r = records(); return !r ? [] : (git('-C', r.root, 'status', '--porcelain', '--', '.', ':(exclude).phase-flow', ...(r.at ? [`:(exclude)${r.at}`] : [])) || '').split('\n').map(l => l.trim().replace(/^\S+\s+/, '')).filter(Boolean); };
function onBranch() {
  const want = P.fm.branch, is = git('branch', '--show-current');
  if (is != null && want && !/^none$/i.test(want) && is !== want) stop(`The plan works on the branch ${want}, and this folder is on ${is || 'no branch'}.`);
}
const only = L => (L.length === 1 && L[0].kind === 'publish' ? 'ready to publish' : 'in progress');
// A phase that is open again proves nothing: its items go back to what they were before it.
function unprove(p) {
  if (!F) return;
  for (const c of P.coverage) {
    const f = F.findings.find(x => x.id === c.id); if (!f) continue;
    const back = p.kind === 'build' && c.phase === p.id && /^(fixed|verified)$/.test(f.status) ? 'planned' : p.kind !== 'build' && c.testedIn === p.id && f.status === 'verified' ? 'fixed' : '';
    if (back) { itemStatus(c.id, back); done.push(`${c.id} is "${back}" again.`); }
  }
}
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
// These commands write who decided themselves, so it is not said twice.
const bare = what => flat(what).replace(/\s*·\s*decided by the owner\b.*$/i, '');
// The lists under the coverage table follow the decisions on the items. An ID that findings.md does not know stays.
function syncLists() {
  const now = readRecord(dir), full = path.join(dir, 'plan.md'); if (!now.plan || !now.findings) return;
  const old = fs.readFileSync(full, 'utf8'), text = old.replace(/^(Deferred|Rejected):(.*)$/gm, (line, name, rest) => {
    const cr = rest.endsWith('\r') ? '\r' : '', is = name.toLowerCase(), had = rest.match(/\b[A-Z]-\d+\b/g) || [], items = now.findings.findings;
    const list = [...new Set([...had.filter(id => { const f = items.find(x => x.id === id); return !f || f.decision === is; }), ...items.filter(f => f.decision === is).map(f => f.id)])].sort();
    return list.join() === [...had].sort().join() ? line : `${name}: ${list.join(', ') || 'none'}${cr}`;
  });
  if (text !== old) fs.writeFileSync(full, text);
}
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
    onBranch(); const loose = otherChanges(); if (loose.length && !opt.allow) stop(`These files have changes that are not committed: ${loose.slice(0, 8).join(', ')}${loose.length > 8 ? `, and ${loose.length - 8} more` : ''}. Ask the owner; when they belong to this work, use --allow "why".`);
    const base = git('rev-parse', '--short', 'HEAD') || 'none', at = () => item('plan.md', id);
    put('plan.md', at(), 'Status', 'in progress'); put('plan.md', at(), 'Base commit', base); put('plan.md', at(), 'Started', today);
    if (P.fm.status !== 'in progress') top('plan.md', 'status', 'in progress');
    nowPart('Next', id); log(id, 'start', `${p.title}. Base commit ${base}.${opt.allow ? ` With uncommitted changes: ${flat(opt.allow)}` : ''}`); done.push(`${id} is in progress, base commit ${base}.`);
  },
  resume([id, why]) {
    const p = phase(id); if (!/in progress|partial|blocked|completed/.test(p.status) || p.kind === 'gate') stop(`${id} is "${p.status}".`); if (!why) stop('Say why it goes on.'); onBranch();
    if (p.status === 'completed') unprove(p);
    put('plan.md', item('plan.md', id), 'Status', 'in progress'); if (P.fm.status !== 'in progress') top('plan.md', 'status', 'in progress');
    nowPart('Next', id); log(id, 'resumed', flat(why)); done.push(`${id} goes on. First unmet item: ${(p.doneWhen.find(x => !x.done) || { text: 'none' }).text}`);
  },
  tick([id, which, what]) {
    const p = phase(id), want = String(which).split(',').map(Number); if (!what) stop('Say what was met.');
    if (want.some(n => !p.doneWhen[n - 1])) stop(`${id} has ${p.doneWhen.length} "Done when" items: ${p.doneWhen.map((x, i) => `${i + 1}. ${x.text}`).join(' ')}`);
    const [from, to] = item('plan.md', id), { L } = file('plan.md'); let i = L.findIndex((l, n) => n > from && n < to && l === '#### Done when'), n = 0;
    for (i++; i < to && !/^#/.test(L[i]); i++) if (/^- \[[ xX]\] /.test(L[i]) && want.includes(++n)) L[i] = L[i].replace(/^- \[ \]/, '- [x]');
    log(id, 'checkpoint', flat(what)); const since = record.log.filter(l => l.phase === id && /^(start|resumed)$/.test(l.kind)).pop(), min = since ? Math.round((d - Date.parse(since.when.replace(' ', 'T'))) / 60000) : NaN;
    done.push(`${id}: ${p.doneWhen.filter((x, j) => x.done || want.includes(j + 1)).length} of ${p.doneWhen.length} done${min >= 0 ? `, ${min} min since it was taken up` : ''}.`);
  },
  finish([id, status, report]) {
    if (/^none\.?$/i.test(flat(opt.waiting) || '')) opt.waiting = '';
    const p = phase(id); if (!['completed', 'partial', 'blocked'].includes(status)) stop('The status is completed, partial, or blocked.');
    if (p.kind === 'gate') stop(`${id} is a step of the owner. Use: gate ${id} "what was decided".`);
    if (p.status !== 'in progress' && !(p.status === 'completed' && status !== 'completed')) stop(`${id} is "${p.status}". Use start or resume first.`);
    const closes = p.kind === 'publish' && status === 'completed', unseen = P.checks.filter(k => k.decision !== 'approved').map(k => k.id);
    if (closes && unseen.length) stop(`These checks of the owner are still open: ${unseen.join(', ')}.`);
    if (!report || !fs.existsSync(report)) stop('Give the file with the report, the bullets as in assets/templates/plan.md.'); if (!opt.now) stop('Give the new text of Now with --now.');
    const open = p.doneWhen.map((x, i) => [i + 1, x]).filter(x => !x[1].done); if (status === 'completed' && open.length) stop(`Not ticked yet: ${open.map(x => `${x[0]}. ${x[1].text}`).join(' ')}`);
    // The commits of this phase on the plan's branch. What a merge brought in from the base branch is the work of others.
    const r = records(), line = P.fm.branch && git('rev-parse', '--verify', '--quiet', 'refs/heads/' + P.fm.branch) ? P.fm.branch : 'HEAD';
    const commits = r && p.baseCommit && p.baseCommit !== 'none' ? git('-C', r.root, 'log', '--first-parent', '--reverse', '--format=%h', `${p.baseCommit}..${line}`, '--', '.', ...(r.at ? [`:(exclude)${r.at}`] : [])) : null;
    // The release itself is a merge on the base branch: the one that brought in this plan's branch, and nobody else's.
    const inside = (a, b) => git('merge-base', '--is-ancestor', a, b) != null, base = P.fm.base && !/^none$/i.test(P.fm.base) ? P.fm.base : '';
    const ref = closes && commits != null && base && ['refs/remotes/origin/' + base, 'refs/heads/' + base].find(x => git('rev-parse', '--verify', '--quiet', x) && inside(p.baseCommit, x));
    const merge = ref ? (git('log', '--first-parent', '--merges', '--format=%h %P', `${p.baseCommit}..${ref}`) || '').split('\n').map(l => l.split(' ')).find(([, , side]) => side && inside(p.baseCommit, side) && inside(side, line)) : null;
    const list = [...(commits || '').split('\n').filter(Boolean), ...(merge ? [merge[0]] : [])].filter((x, i, all) => all.indexOf(x) === i).join(', ') || 'none';
    const at = () => item('plan.md', id);
    const body = text('@' + report).split('\n').filter(l => l.trim() && !/^#/.test(l)), [from, to] = at(), s = file('plan.md').L.findIndex((l, n) => n > from && n < to && l === '#### Report');
    if (s < 0) stop(`${id} has no "#### Report".`);
    if (!body.some(l => /^- What changed:/i.test(l))) stop('The report starts with "- What changed:" and its lines.');
    file('plan.md').L.splice(s + 1, to - s - 1, '', ...body, '');
    put('plan.md', at(), 'Status', status); put('plan.md', at(), 'Finished', status === 'completed' ? today : '');
    if (commits != null) put('plan.md', at(), 'Commits', list); else done.push('The commits could not be read. Write them with: set ' + id + ' Commits "…".');
    if (status === 'completed' && F) for (const c of P.coverage) {
      const f = F.findings.find(x => x.id === c.id); if (!f) continue;
      if (p.kind === 'build' && c.phase === id && f.status === 'planned') itemStatus(c.id, 'fixed');
      if (p.kind !== 'build' && c.testedIn === id && f.status === 'fixed') itemStatus(c.id, 'verified');
    }
    if (status !== 'completed') unprove(p);
    const left = P.phases.filter(x => x.id !== id && x.status !== 'completed'), next = opt.next || (status === 'completed' ? following(id, true) : id);
    // The report names the same next phase as Now does: whoever writes the report cannot know what still waits.
    if (status === 'completed') { const [a, b] = at(), { L } = file('plan.md'); for (let i = a; i < b; i++) if (/^- Next:/.test(L[i])) L[i] = `- Next: ${next}`; }
    top('plan.md', 'status', status === 'blocked' ? 'blocked' : closes ? 'published' : status === 'completed' ? only(left) : 'in progress');
    if (closes && F) top('findings.md', 'status', 'closed');
    nowText(flat(opt.now)); nowPart('Next', next); nowPart('Waiting for owner', flat(opt.waiting) || 'none');
    log(id, status === 'blocked' ? 'blocked' : 'done', flat(opt.log) || `${status[0].toUpperCase() + status.slice(1)}. ${flat(opt.waiting) ? 'Waits for: ' + flat(opt.waiting) + '. ' : ''}Next: ${next}.`);
    done.push(`${id} is ${status}. Commits: ${list}${closes && base && commits != null && !merge ? '. No merge into the base branch was found; after "git fetch" name it with: set ' + id + ' Commits "…"' : ''}. Next: ${next}.`);
  },
  gate([id, what]) {
    const p = phase(id); if (p.kind !== 'gate') stop(`${id} is not a gate.`); if (!what) stop('Say what the owner decided.'); what = bare(what);
    const D = nextId('D'), [from, to] = item('plan.md', id), { L } = file('plan.md');
    for (let i = from; i < to; i++) L[i] = L[i].replace(/^- \[ \]/, '- [x]');
    put('plan.md', item('plan.md', id), 'Status', 'completed'); put('plan.md', item('plan.md', id), 'Finished', today);
    add('Decisions', `- ${D} · ${today} · ${flat(what)} · decided by the owner`); log('owner', 'decision', `${id}, ${D}: ${flat(what)}`);
    if (P.now.next === id) nowPart('Next', following(id, true));
    if (only(P.phases.filter(x => x.id !== id && x.status !== 'completed')) === 'ready to publish') top('plan.md', 'status', 'ready to publish');
    done.push(`${id} is completed, recorded as ${D}.`);
  },
  decide([id, what]) {
    if (!/^Q-/.test(id || '') || !what) stop('Usage: decide Q-001 "the decision".');
    const { L } = file('plan.md'), i = L.findIndex(l => l.startsWith(`- ${id} ·`)); if (i < 0) stop(`${id} is not among the questions.`);
    let n = 1; while (/^\s{2,}\S/.test(L[i + n] || '')) n++; L.splice(i, n); what = bare(what);
    const D = nextId('D'); add('Decisions', `- ${D} · ${today} · ${flat(what)} (${id}) · decided by the owner`); log('owner', 'decision', `${id}, ${D}: ${flat(what)}`); done.push(`${id} is answered, recorded as ${D}.`);
  },
  now([what]) {
    if (!what) stop('Say where the plan stands.'); if (opt.next && opt.next !== 'none') phase(opt.next);
    nowText(flat(what)); if (opt.next) nowPart('Next', opt.next); if (opt.waiting) nowPart('Waiting for owner', flat(opt.waiting)); done.push('Now is rewritten.');
  },
  log([who, kind, what]) { if (!KINDS.includes(kind)) stop(`The kinds are: ${KINDS.join(', ')}.`); if (!what) stop('Say what happened.'); log(who, kind, flat(what)); done.push('Logged.'); },
  add([letter, what]) {
    const place = { D: 'Decisions', Q: 'Questions for the owner', T: 'Owner tasks', C: 'Plan changes', H: 'By-hand checks after release' }[letter];
    if (!/^[DQTCHFIRK]$/.test(letter || '') || !what) stop('Usage: add D|Q|T|C|H "text", or add F|I|R|K block.md.');
    const id = nextId(letter);
    if (place) {
      const t = flat(what); if (letter === 'Q' && !/^P\d+ · .*Recommendation: .*Blocks: /.test(t)) stop('A question reads: P03 · the question · Recommendation: … · Blocks: …');
      if (letter === 'T' && !/Needed before: .*Claude can: /.test(t)) stop('A task reads: the task · Needed before: P05 · Claude can: …');
      add(place, /[TH]/.test(letter) ? `- [ ] ${id} · ${t}` : letter === 'Q' ? `- ${id} · ${t.replace(/( · Answer:.*)?$/, ' · Answer:')}` : letter === 'C' ? `- ${id} · ${today} · ${t.replace(/( · (pending|approved|rejected))?$/, (m, s, v) => ` · ${v || 'pending'}`)}` : `- ${id} · ${today} · ${/ · (decided|chosen) by /.test(t) ? t : t + ' · chosen by the session'}`);
    } else {
      let b = text('@' + what.replace(/^@/, '')); const name = letter === 'K' ? 'plan.md' : 'findings.md'; if (!b.startsWith(`### ${letter}-NEW ·`)) stop(`The file starts with "### ${letter}-NEW · …".`);
      // The number of a check is known only now, so its pictures get their names here.
      if (letter === 'K') b = b.replace(/^- Picture (before|after): *(.+)$/gm, (line, when, at) => {
        const from = at.trim().replace(/^`|`$/g, ''); if (/^none$/i.test(from) || fs.existsSync(path.join(dir, from))) return line;
        if (!fs.existsSync(from)) stop(`The picture ${from} does not exist.`); const to = `pictures/${id}-${when}${path.extname(from).toLowerCase()}`;
        fs.mkdirSync(path.join(dir, 'pictures'), { recursive: true }); fs.copyFileSync(from, path.join(dir, to)); return `- Picture ${when}: ${to}`;
      });
      const L = file(name).L, section = letter === 'K' ? '## Owner checks' : null, r = section && span(name, section, 2);
      // A finding goes after the last one, so a later round stays together.
      const last = section ? r[1] : (() => { let e = -1; L.forEach((l, i) => { if (/^### [FIR]-\d+ ·/.test(l)) e = span(name, l, 3)[1]; }); return e < 0 ? L.length : e; })();
      let at = last; while (at > 0 && !L[at - 1].trim()) at--; L.splice(at, last - at, '', ...b.replace(`${letter}-NEW`, id).split('\n'), '');
    }
    done.push(`Added ${id}.`);
  },
  place([id, to, tested]) {
    const f = F && F.findings.find(x => x.id === id); if (!f || !to || !tested) stop('Usage: place F-007 P05 P07: the item, its phase, and the phase that tests it.');
    const p = phase(to), q = phase(tested); if (f.decision !== 'approved' && !opt.approved) stop(`${id} is ${f.decision}, not approved. When the owner has just approved it, add --approved "their words".`);
    if (p.kind !== 'build' || p.status !== 'not started') stop(`${to} is a ${p.kind} phase and "${p.status}". Choose a build phase that has not started.`);
    if (!/^(test|publish)$/.test(q.kind) || q.status === 'completed' || P.phases.indexOf(q) <= P.phases.indexOf(p)) stop(`${tested} cannot test it: choose a test or publish phase after ${to} that is not completed.`);
    if (f.decision !== 'approved') { put('findings.md', item('findings.md', id), 'Decision', 'approved'); put('findings.md', item('findings.md', id), 'Decision note', `${today} ${flat(opt.approved)}`); }
    put('findings.md', item('findings.md', id), 'Phase', to);
    for (const x of q.kind === 'test' ? [p, q] : [p]) if (!x.findings.includes(id)) put('plan.md', item('plan.md', x.id), 'Findings', [...x.findings, id].join(', '));
    const { L } = file('plan.md'), row = `| ${id} | ${f.title.replace(/\|/g, '/')} | ${to} | ${tested} | planned |`, had = L.findIndex(l => new RegExp(`^\\|\\s*${id}\\s*\\|`).test(l));
    if (had > -1) L[had] = row; else { const [a, b] = span('plan.md', '## Coverage', 2) || stop('plan.md has no section "Coverage".'); let e = -1; for (let i = a; i < b; i++) if (/^\|/.test(L[i])) e = i; if (e < 0) stop('The Coverage table is missing.'); L.splice(e + 1, 0, row); }
    itemStatus(id, 'planned');
    if (!P.changes.some(c => c.status !== 'rejected' && new RegExp(`\\b${id}\\b`).test(c.text))) add('Plan changes', `- ${nextId('C')} · ${today} · the owner's approval · ${id} goes into ${to} and is tested in ${tested} · approved`);
    log('plan', 'decision', `${id} was approved and goes into ${to}, tested in ${tested}.`); done.push(`${id} is planned in ${to}. Now write its work into "In scope" and "Done when" of ${to}: replace ${to} "an existing line" "that line and the new one".`);
  },
  replace([id, before, after]) {
    if (after === undefined || !text(before)) stop('Usage: replace P03 "old text" "new text".');
    const part = { now: '## Now', facts: '## Repository facts', rules: '## Rules for every phase' }[id], name = /^[FIR]-/.test(id) ? 'findings.md' : 'plan.md';
    const [from, to] = part ? span('plan.md', part, 2) || stop('plan.md has no such section.') : /^([FIR]-|P\d|K-)/.test(id) ? item(name, id) : lineItem(id), { L } = file(name);
    const old = L.slice(from, to).join('\n'), n = old.split(text(before)).length - 1; if (n !== 1) stop(`This text is ${n ? n + ' times' : 'not'} in ${id}. Give a longer or exact part of it.`);
    L.splice(from, to - from, ...old.replace(text(before), () => text(after)).split('\n')); done.push(`${id} is corrected.`);
  },
  message([id, words]) {
    if (!/^M-\w+$/.test(id || '') || !text(words)) stop('Usage: message M-123 "the words of the owner".'); if (P && P.messages.some(m => m.id === id)) stop(`${id} is already in the record.`);
    const rows = text(words).split('\n').map(l => l.trim()).filter(Boolean); add('Owner messages', `- ${id} · ${today} · ${rows.join('\n  ')} · Handled:`);
    log('owner', 'decision', `${id}: a message on the page.`); done.push(`${id} is copied. When it is dealt with: set ${id} Handled "what was done".`);
  },
  set([id, key, value, ...more]) {
    if (id === 'plan' || id === 'findings') { top(id + '.md', key, flat(value)); done.push(`${id}.md: ${key} is ${flat(value)}.`); return; }
    if (/^[TH]-/.test(id || '')) { const { L } = file('plan.md'), i = L.findIndex(l => new RegExp(`^- \\[[ xX]\\] ${id} ·`).test(l)); if (i < 0 || !/^(done|open)$/.test(key)) stop(`Usage: set ${id} done.`); L[i] = L[i].replace(/^- \[[ xX]\]/, key === 'done' ? '- [x]' : '- [ ]'); }
    else if (/^M-/.test(id || '')) { if (!/^handled$/i.test(key || '') || !value) stop('Usage: set M-123 Handled "what was done".'); const { L } = file('plan.md'), [a, b] = lineItem(id); L.splice(a, b - a, ...(L.slice(a, b).join('\n').replace(/ · Handled:[\s\S]*$/, '') + ' · Handled: ' + flat(value)).split('\n')); }
    else if (/^C-/.test(id || '')) { const { L } = file('plan.md'), i = L.findIndex(l => l.startsWith(`- ${id} ·`)); if (i < 0 || !/^(approved|rejected|pending)$/.test(key)) stop('Usage: set C-001 approved.'); let e = i; while (/^\s{2,}\S/.test(L[e + 1] || '')) e++; L[e] = L[e].replace(/ · (pending|approved|rejected)[^·]*$/, '') + ` · ${key}`; }
    else {
      const name = /^[FIR]-/.test(id || '') ? 'findings.md' : /^(P\d|K-)/.test(id || '') ? 'plan.md' : stop('Usage: set F-007 "Decision" "approved".'); if (!key) stop('Name the field.'); if (more.length % 2) stop('Give a value for each field.');
      for (const [k, v] of [[key, value], ...more.flatMap((x, i) => (i % 2 ? [] : [[x, more[i + 1]]]))]) if (/^[FIR]-/.test(id) && /^status$/i.test(k) && P) itemStatus(id, flat(v)); else put(name, item(name, id), k, flat(v));
    }
    done.push(`${id} is changed.`);
  }
};
/* ---------- Commands that leave the record as it is ---------- */
const here = path.dirname(fileURLToPath(import.meta.url));
const OTHER = {
  // An empty form, taken from the templates, so there is one place that says how an item is written.
  form([kind]) {
    const from = [path.join(here, '..', 'assets', 'templates'), path.join(here, 'templates')].find(f => fs.existsSync(f)); if (!from) stop('The templates are missing. Build the page once.');
    const plan = fs.readFileSync(path.join(from, 'plan.md'), 'utf8').replace(/\r\n/g, '\n'), finds = fs.readFileSync(path.join(from, 'findings.md'), 'utf8').replace(/\r\n/g, '\n');
    const cut = (s, re) => ((s.match(re) || [''])[0]).trim(), line = l => cut(plan, new RegExp(`^- (\\[ \\] )?${l}-001 .*$`, 'm')).replace(/^- (\[ \] )?\w-001 · (\{YYYY-MM-DD\} · )?/, '').replace(/ · (Answer:|\{pending \| approved \| rejected\})$/, '');
    if (/^[FIR]$/.test(kind || '')) console.log(cut(finds, new RegExp(`^### ${kind}-001 [\\s\\S]*?(?=^### |^<!--)`, 'm')).replace(`${kind}-001`, `${kind}-NEW`) + '\n\n' + cut(finds, /^FIELD RULES[\s\S]*?(?=^-->)/m));
    else if (kind === 'K') console.log(cut(plan, /^### K-001 [\s\S]*?(?=^## )/m).replace('K-001', 'K-NEW'));
    else if (kind === 'report') console.log(cut(plan, /(?<=^#### Report\n)[\s\S]*?(?=^### )/m).replace(/<!--[\s\S]*?-->\n*/g, ''));
    else if (/^[QTCH]$/.test(kind || '')) console.log(line(kind)); else stop('The forms are F, I, R, K, Q, T, C, H, and report.');
  },
  check() {
    const c = check(dir); if (c.fail.length) { console.log('THE CHECK FAILS:'); c.fail.forEach(l => console.log('  - ' + l)); } else console.log('The check passes.');
    c.review.forEach(l => console.log('  - ' + l)); if (c.fail.length) process.exit(1);
  },
  save([message]) {
    if (!message) stop('Give the commit message.'); const fm = (P || F || {}).fm || {}, bad = check(dir).fail;
    if (bad.length) { console.log('Nothing was committed. THE CHECK FAILS:'); bad.forEach(l => console.log('  - ' + l)); process.exit(1); }
    const r = records(); for (const f of new Set([process.cwd(), ...(r ? [r.root] : [])])) fs.rmSync(path.join(f, '.phase-flow'), { recursive: true, force: true });
    if (!r) { console.log('There is no git here, so nothing was committed.'); return; }
    const is = git('branch', '--show-current'), ours = [fm.branch, fm.base].filter(b => b && !/^none$/i.test(b)); if (ours.length && !ours.includes(is)) stop(`The plan's branch is ${fm.branch}, and this folder is on ${is || 'no branch'}.`);
    const tools = path.join(path.dirname(path.resolve(dir)), '.tools'), at = [path.resolve(dir), ...(fs.existsSync(tools) ? [tools] : [])];
    const call = (...a) => { const x = spawnSync('git', a, { cwd: r.root, encoding: 'utf8' }); if (x.status !== 0) { console.error(`git ${a[0]} failed: ${(x.stderr || x.stdout).trim()}`); process.exit(1); } return x.stdout.trim(); };
    if (git('check-ignore', '-q', path.join(path.resolve(dir), 'findings.md')) != null) console.log('The record is kept on this computer only, so it was not committed.');
    else {
      call('add', '--', ...at);
      if (!call('diff', '--cached', '--name-only', '--', ...at)) console.log('The record has nothing new to commit.');
      else { call('commit', '-q', '-m', text(message), ...(opt.trailer ? ['-m', text(opt.trailer)] : []), '--', ...at); console.log(`Committed the record: ${git('rev-parse', '--short', 'HEAD')}.`); }
    }
    const loose = otherChanges(); if (loose.length) console.log(`Outside the record and not committed: ${loose.slice(0, 8).join(', ')}${loose.length > 8 ? `, and ${loose.length - 8} more` : ''}.`);
    if (!opt.push) return;
    const remote = (git('remote') || '').split('\n').filter(Boolean); if (!remote.length) { console.log('There is no remote, so nothing was pushed.'); return; }
    if (is !== fm.branch || is === fm.base) { console.error(`Not pushed: this folder is on ${is}. Only the plan's branch is pushed here.`); process.exit(1); }
    call('push', '-q', '-u', remote.includes('origin') ? 'origin' : remote[0], `HEAD:refs/heads/${is}`); console.log(`Pushed ${is}.`);
  },
  keep([main]) {
    if (!main || !fs.existsSync(path.join(main, '.git'))) stop('Give the main folder of the project, the one that stays.');
    const r = records(), from = path.dirname(path.resolve(dir)); if (!r) stop('There is no git here.'); if (fs.realpathSync.native(r.root) === fs.realpathSync.native(main)) stop('The record is already in that folder.');
    const to = path.join(path.resolve(main), r.at), names = [path.basename(path.resolve(dir)), '.gitignore', '.tools', 'fixes.md'].filter(n => fs.existsSync(path.join(from, n)));
    const list = (root, sub = '') => fs.readdirSync(path.join(root, sub), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? list(root, path.join(sub, e.name)) : [path.join(sub, e.name)]));
    const all = names.flatMap(n => (fs.statSync(path.join(from, n)).isDirectory() ? list(from, n) : [n])), equal = f => fs.existsSync(path.join(to, f)) && fs.readFileSync(path.join(to, f)).equals(fs.readFileSync(path.join(from, f)));
    const clash = all.filter(f => !f.startsWith('.tools') && fs.existsSync(path.join(to, f)) && !equal(f)); if (clash.length) stop(`These files are already there and differ: ${clash.slice(0, 8).join(', ')}. Compare them first.`);
    for (const f of all) { fs.mkdirSync(path.dirname(path.join(to, f)), { recursive: true }); fs.copyFileSync(path.join(from, f), path.join(to, f)); }
    const lost = all.filter(f => !equal(f)); if (lost.length) { console.error(`NOT SAFE: these files did not arrive: ${lost.join(', ')}`); process.exit(1); }
    console.log(`All ${all.length} files of the record are in ${to} and were compared. The separate folder no longer holds the only copy.`);
  }
};
if (Object.hasOwn(OTHER, cmd)) { OTHER[cmd](args); process.exit(0); }
if (!Object.hasOwn(DO, cmd)) stop(`"${cmd}" is not a command. The commands are: ${[...Object.keys(DO), ...Object.keys(OTHER)].join(', ')}.`);
const before = check(dir).review;
DO[cmd](args);
for (const n of ['plan.md', 'findings.md']) if (files[n] || (n === 'plan.md' && P)) if (fs.existsSync(path.join(dir, n))) top(n, 'updated', today);
for (const f of Object.values(files)) fs.writeFileSync(f.full, f.L.join(f.crlf ? '\r\n' : '\n'));
if (cmd === 'start' || cmd === 'resume') copyTools(dir);
syncLists();
const after = check(dir), fresh = after.review.filter(l => !before.includes(l));
console.log(done.join('\n'));
if (after.fail.length) { console.log('THE CHECK FAILS:'); after.fail.forEach(l => console.log('  - ' + l)); } else console.log(`The check passes${fresh.length ? ', with new review points:' : '.'}`);
fresh.forEach(l => console.log('  - ' + l));
if (opt.page && !after.fail.length) { const b = spawnSync(process.execPath, [path.join(here, 'build.mjs'), dir], { encoding: 'utf8' }); console.log((b.stdout + b.stderr).trim()); if (b.status) process.exit(1); }
process.exit(after.fail.length ? 1 : 0);
