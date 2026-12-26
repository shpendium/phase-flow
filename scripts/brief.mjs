#!/usr/bin/env node
// Print the part of a plan that one session needs, instead of the whole plan.
// Usage: node brief.mjs <plan folder> <phase>   everything one phase needs, for building or checking it
//        node brief.mjs <plan folder>           where the plan stands: phases, what waits for the owner, the last events
// It changes nothing. A finished plan is mostly finished phases, and reading those again in every session is waste.
// Nothing is hidden: what is shortened says where the full text is.
import path from 'node:path';
import { read, readRecord } from './lib.mjs';

const [dir, id] = process.argv.slice(2);
const rec = dir ? readRecord(dir) : null, P = rec && rec.plan, F = rec && rec.findings;
if (!rec || (!P && !F)) { console.error('Usage: node brief.mjs <plan folder> [phase]'); process.exit(2); }
const phase = id && P ? P.phases.find(p => p.id === id) : null;
if (id && !phase) { console.error(`There is no phase ${id}. The phases are: ${P ? P.phases.map(p => p.id).join(', ') : 'none yet'}.`); process.exit(2); }

const out = [], say = (title, lines) => { const L = [].concat(lines).filter(l => l != null && l !== ''); if (L.length) out.push('', `## ${title}`, '', ...L); };
const dash = L => L.map(l => '- ' + l), cut = (t, n) => (t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + ' …' : t);
// The text of one "### ID · title" block as it is written, with the lines where it stands, so it can be edited there.
function block(file, item) {
  const L = (read(path.join(dir, file)) || '').split('\n'), from = L.findIndex(l => l.startsWith(`### ${item} ·`));
  if (from < 0) return null;
  let to = from + 1; while (to < L.length && !/^#{2,3} /.test(L[to])) to++;
  return { where: `${file} lines ${from + 1} to ${to}`, text: L.slice(from, to).join('\n').replace(/<!--[\s\S]*?-->\n*/g, '').replace(/#### Prompt\n[\s\S]*?```\n(?=\n|$)\n?/, '').trim() };
}
const lines = file => (read(path.join(dir, file)) || '').split('\n').length;
const fm = Object.assign({}, F ? F.fm : {}, P ? P.fm : {});
out.push(`# ${phase ? `${phase.id} of ` : ''}${fm.plan} (${fm.project})`, '', dash([
  `Status: ${fm.status} · branch ${fm.branch || 'none'} from ${fm.base || '?'} · remote: ${fm.remote || '?'} · folder: ${fm.workdir || '.'}`,
  `Tracker page: ${fm.artifact || 'not published'} · made with ${fm.skill || '?'}`,
  `The full record: plan.md has ${lines('plan.md')} lines, findings.md ${lines('findings.md')}. Open them only for what is not here, and only the lines you need.`
]).join('\n'));

if (!P) {
  say('Not decided yet', dash(F.findings.filter(f => /pending|discuss/.test(f.decision)).map(f => `${f.id} · ${f.title} · ${f.severity || f.value || f.priority} · recommended: ${f.recommendation}`)));
  say('Decided', dash(F.findings.filter(f => !/pending|discuss/.test(f.decision)).map(f => `${f.id} · ${f.title} · ${f.decision}${f.decisionNote ? ' · ' + f.decisionNote : ''}`)));
  say('Last events', dash(rec.log.slice(-8).map(l => `${l.when} · ${l.phase} · ${l.kind} · ${l.text}`)));
  console.log(out.join('\n')); process.exit(0);
}

say('Now', [P.now.text, `- Next: ${P.now.next || 'none'}`, `- Waiting for owner: ${P.now.waiting || 'none'}`]);
const others = p => `${p.id} · ${p.title} · ${p.kind} · ${p.status}${p.status === 'completed' || p.kind === 'gate' ? '' : ` · ${p.model} ${p.effort} · ${p.expected || 'no expected time'}`}${p.depends.length ? ` · after ${p.depends.join(', ')}` : ''}`;
const openQ = P.questions.filter(q => !q.answer), openT = P.tasks.filter(t => !t.done), waitC = P.changes.filter(c => /^pending/.test(c.status) || !c.status);
const line = l => `${l.when} · ${l.phase} · ${l.kind} · ${cut(l.text, 400)}`;

if (phase) {
  const b = block('plan.md', id), deps = P.phases.filter(p => phase.depends.includes(p.id));
  say(`This phase (${b.where})`, b.text.replace(/^### /, '').replace(/^#### /gm, '### '));
  // A test phase needs what the phases it covers changed; a build phase needs what it stands on.
  say('The phases it depends on', deps.map(p => `- ${p.id} · ${p.title} · ${p.status}${p.commits.length ? ` · commits ${p.commits.join(', ')}` : ''}${p.report ? '\n' + p.report.changed.slice(0, 8).map(c => '  - ' + cut(c, 260)).join('\n') + (p.report.changed.length > 8 || p.report.changed.some(c => c.length > 260) ? `\n  - In full: ${block('plan.md', p.id).where}` : '') : ''}`));
  const mine = F ? F.findings.filter(f => phase.findings.includes(f.id) || f.phase === id) : [];
  // A phase that tests or releases needs what was wrong and what should be true now. The phase that builds needs the whole finding.
  const short = f => { const x = block('findings.md', f.id); return `### ${f.id} · ${f.title}\n- Where: ${cut(f.where, 300)}${f.phase ? ` · built in ${f.phase}` : ''}${f.decisionNote ? `\n- Decision note: ${f.decisionNote}` : ''}\n- Problem: ${cut(f.problem.replace(/\s+/g, ' '), 350)}\n- Fix: ${cut(f.fix.replace(/\s+/g, ' '), 500)}\n(in full: ${x.where})\n`; };
  say('Its findings', mine.map(f => { const x = block('findings.md', f.id); return phase.kind !== 'build' && f.phase !== id ? short(f) : `${x.text}\n(${x.where})\n`; }));
  say('Keep as is', F ? dash(F.keep) : []);
  say('Repository facts', dash(P.facts.map(f => `${f[0]}: ${f[1]}`)));
  say('Rules for every phase', [...P.rules.map((r, i) => `${i + 1}. ${r}`), '\nWhere one of these differs from the instructions you were started with, those instructions count. This brief stands in for reading the whole record.']);
  const touches = t => new RegExp(`\\b(${[id, ...phase.findings].join('|')})\\b`).test(t);
  // A decision that names only other phases or items is shortened. One that names none holds for all of them and stays whole.
  const elsewhere = d => /\b(P\d{2,}|[FIRKQC]-\d{3})\b/.test(d.text) && !touches(d.text) && !phase.depends.some(x => new RegExp(`\\b${x}\\b`).test(d.text));
  const far = P.decisions.filter(elsewhere).length;
  say('Decisions', [...dash(P.decisions.map(d => [d.id, d.date, elsewhere(d) ? cut(d.text, 90) : d.text].filter(Boolean).join(' · '))), far ? `(${far} about other phases may be shortened with "…"; they are whole under "Decisions" in plan.md.)` : null]);
  say('Open, and about this phase', dash([
    ...openQ.filter(q => q.phase === id || touches(q.text + q.blocks)).map(q => `${q.id} · ${q.phase} · ${q.text} · Recommendation: ${q.recommendation} · Blocks: ${q.blocks || 'not said'}`),
    ...openT.filter(t => touches(t.before)).map(t => `${t.id} · ${t.text} · needed before ${t.before}`),
    ...waitC.filter(c => touches(c.text)).map(c => `${c.id} · ${c.text} · pending`),
    ...P.checks.filter(k => k.phase === id || k.decision === 'change').map(k => `${k.id} · ${k.phase} · ${k.title} · ${k.decision}${k.note ? ' · ' + k.note : ''}`)
  ]));
  // What comes later is what a session might be tempted to do; what is finished needs only its number.
  const rest = P.phases.filter(p => p !== phase), over = rest.filter(p => p.status === 'completed');
  say('The other phases', [...dash(rest.filter(p => p.status !== 'completed').map(p => `${p.id} · ${p.title} · ${p.kind} · ${p.status}${p.depends.includes(id) ? ' · needs this one' : ''}`)), over.length ? `Completed: ${over.map(p => p.id).join(', ')}` : null]);
  say('Log', dash(rec.log.filter(l => l.phase === id).slice(-12).concat(deps.flatMap(p => rec.log.filter(l => l.phase === p.id).slice(-2))).map(line)));
} else {
  say('Phases', dash(P.phases.map(others)));
  say('Waits for the owner', dash([
    ...P.phases.filter(p => p.kind === 'gate' && p.status !== 'completed').map(p => `${p.id} · step of the owner · ${p.status} · ${cut(p.goal, 300)}`),
    ...openQ.map(q => `${q.id} · ${q.phase} · ${q.text} · Recommendation: ${q.recommendation} · Blocks: ${q.blocks || 'not said'}`),
    ...(F ? F.findings.filter(f => /pending|discuss/.test(f.decision)) : []).map(f => `${f.id} · ${f.title} · ${f.severity || f.value || f.priority} · ${f.decision} · recommended: ${f.recommendation}`),
    ...waitC.map(c => `${c.id} · plan change by ${c.by} · ${cut(c.text, 300)}`),
    ...openT.map(t => `${t.id} · ${t.text} · needed before ${t.before || 'not said'} · Claude can: ${t.help || 'not said'}`),
    ...P.checks.filter(k => k.decision !== 'approved').map(k => `${k.id} · ${k.phase} · ${k.title} · ${k.decision}${k.note ? ' · ' + k.note : ''}`)
  ]));
  say('Repository facts', dash(P.facts.map(f => `${f[0]}: ${f[1]}`)));
  say('Decisions', dash(P.decisions.map(d => [d.id, d.date, d.text].filter(Boolean).join(' · '))));
  say('Last events', dash(rec.log.slice(-10).map(line)));
}
console.log(out.join('\n'));
