#!/usr/bin/env node
// Check one plan folder against the rules of the phase-flow record.
// Usage: node check.mjs <plan folder>
// Prints failures (must be fixed) and review points (decide: fix or keep deliberately). Exits 1 on any failure.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readRecord } from './lib.mjs';

// Returns what must be fixed, what to decide, and what the plan holds. record.mjs uses it too.
export function check(dir) {
  const { findings: F, plan: P, log } = readRecord(dir);
  const fail = [], review = [];
  const ITEM_STATUS = ['open', 'planned', 'fixed', 'verified', 'deferred', 'rejected'];
  const one = (v, set, what) => { if (!set.includes(v)) fail.push(`${what}: "${v}" is not one of ${set.join(', ')}.`); };

  // ---------- findings.md ----------
  if (!F) fail.push('findings.md is missing.');
  else {
    for (const k of ['plan', 'project', 'round', 'status', 'updated']) if (!F.fm[k]) fail.push(`findings.md front matter: "${k}" is empty.`);
    if (F.fm.status) one(F.fm.status, ['review', 'awaiting decisions', 'planned', 'closed'], 'findings.md status');
    if (!F.scope.areas.length) fail.push('findings.md: Scope has no areas.');
    one(F.scope.depth, ['quick', 'standard', 'deep'], 'findings.md Scope depth');
    if (!F.scope.notReviewed) fail.push('findings.md: "Not reviewed" is empty. Say what was left out, or "nothing".');
    if (!F.method.checked.length) fail.push('findings.md: Method lists nothing under Checked.');
    if (!F.method.notRun.length) review.push('findings.md: "Not run" is empty. Confirm that every check was really run.');
    if (!F.summary) fail.push('findings.md: Summary is empty.');
    if (F.title.replace(/^Review of [^:]*:\s*/, '').length > 60) review.push('findings.md: the title after the project name is over 60 characters. It is the page heading; shorten it.');
    const seen = new Set();
    for (const f of F.findings) {
      const at = `${f.id}`;
      if (seen.has(f.id)) fail.push(`${at}: the ID is used twice.`); seen.add(f.id);
      const idea = f.type === 'proposal', request = f.type === 'request';
      one(f.type, ['defect', 'improvement', 'proposal', 'request'], `${at} Type`);
      if (f.id[0] !== (idea ? 'I' : request ? 'R' : 'F')) fail.push(`${at}: proposals use I- IDs, requests use R- IDs, and all other findings use F- IDs.`);
      if (idea) one(f.value, ['high', 'medium', 'low'], `${at} Value`); else if (request) one(f.priority, ['must', 'should', 'could'], `${at} Priority`); else one(f.severity, ['critical', 'major', 'minor'], `${at} Severity`);
      one(f.effort, ['S', 'M', 'L'], `${at} Effort`);
      one(f.evidence, ['confirmed', 'read in code', 'reported'], `${at} Evidence`);
      one(f.recommendation, ['approve', 'defer', 'reject'], `${at} Recommendation`);
      one(f.decision, ['pending', 'approved', 'rejected', 'deferred', 'discuss'], `${at} Decision`);
      one(f.status, ITEM_STATUS, `${at} Status`);
      for (const k of ['title', 'area', 'where', 'origin', 'problem', 'impact', 'fix']) if (!f[k]) fail.push(`${at}: "${k}" is empty.`);
      if (f.decision !== 'approved' && f.phase) fail.push(`${at}: only an approved item has a phase, and this one is ${f.decision}.`);
      if (/^P\d+/.test(f.origin) && f.severity === 'minor' && f.decision === 'pending') review.push(`${at}: a minor finding from ${f.origin} waits for the owner. Unless this plan caused it or it is in the way, keep it for the next round: decision and status "deferred".`);
      if (f.evidence !== 'confirmed' && !idea && !request && !/reproduc|confirm|check/i.test(f.fix)) review.push(`${at}: the evidence is "${f.evidence}". Say in the fix that the phase reproduces it first.`);
    }
  }

  // ---------- plan.md ----------
  if (P) {
    for (const k of ['plan', 'project', 'status', 'branch', 'base', 'remote', 'workdir', 'updated']) if (!P.fm[k]) fail.push(`plan.md front matter: "${k}" is empty.`);
    if (P.fm.status) one(P.fm.status, ['planned', 'in progress', 'blocked', 'ready to publish', 'published'], 'plan.md status');
    if (F && P.fm.plan !== F.fm.plan) fail.push('plan.md and findings.md name different plans.');
    if (!P.now.text) fail.push('plan.md: the Now section has no text.');
    if (!P.rules.length) fail.push('plan.md: "Rules for every phase" is empty.');
    if (!P.facts.some(f => f[0] === 'Quick check' && f[1])) fail.push('plan.md: Repository facts has no "Quick check".');
    const byId = new Map(P.phases.map(p => [p.id, p]));
    if (byId.size !== P.phases.length) fail.push('plan.md: a phase ID is used twice.');
    if (!P.phases.length) fail.push('plan.md: there are no phases.');
    P.phases.forEach((p, i) => {
      const at = p.id;
      if (!/^P\d{2,}$/.test(p.id)) fail.push(`${at}: phase IDs look like P01.`);
      one(p.kind, ['build', 'test', 'gate', 'publish'], `${at} Kind`);
      one(p.status, ['not started', 'in progress', 'completed', 'partial', 'blocked', 'waiting for owner'], `${at} Status`);
      if (!p.goal) fail.push(`${at}: Goal is empty.`);
      if (!p.doneWhen.length) fail.push(`${at}: "Done when" has no item.`);
      for (const d of p.depends) {
        if (!byId.has(d)) fail.push(`${at}: depends on ${d}, which does not exist.`);
        else if (P.phases.indexOf(byId.get(d)) > i) fail.push(`${at}: depends on ${d}, which comes later in the plan.`);
      }
      if (p.kind === 'gate') { if (p.status === 'in progress') fail.push(`${at}: a gate is "waiting for owner", never "in progress".`); return; }
      if (p.status === 'waiting for owner') fail.push(`${at}: only a gate can be "waiting for owner".`);
      one(p.model, ['fable', 'opus', 'sonnet', 'haiku'], `${at} Model`);
      one(p.effort, ['low', 'medium', 'high', 'xhigh', 'max'], `${at} Effort`);
      if (p.effort === 'max') review.push(`${at}: effort is "max". Keep it only if the owner asked for it.`);
      if (!p.inScope.length) fail.push(`${at}: "In scope" is empty.`);
      if (!p.notIn.length) fail.push(`${at}: "Not in this phase" is empty. Name what the session must leave alone.`);
      if (!/^\/phase-flow run /.test(p.prompt)) fail.push(`${at}: the Prompt block does not hold a /phase-flow run command.`);
      if (p.status === 'in progress' && (!p.started || !p.baseCommit)) fail.push(`${at}: an in-progress phase records its start date and base commit.`);
      if (p.status === 'completed') {
        if (!p.finished) fail.push(`${at}: a completed phase has a finish date.`);
        if (!p.report) fail.push(`${at}: a completed phase has a report.`);
        const open = p.doneWhen.filter(d => !d.done).length;
        if (open) fail.push(`${at}: completed, but ${open} "Done when" item(s) are not ticked. Use "partial" or finish them.`);
      }
      if (p.report && p.report.detailsFile && !fs.existsSync(path.join(dir, p.report.detailsFile))) fail.push(`${at}: the report names ${p.report.detailsFile}, which does not exist.`);
      if (p.kind === 'build' && p.doneWhen.length && !p.doneWhen.some(d => /quick check/i.test(d.text))) review.push(`${at}: no "Done when" item mentions the quick check.`);
      // An automatic run goes on past a waiting phase only with phases that do not depend on it, so each dependency must be a real one.
      if (p.kind === 'build' && p.status === 'not started') for (const d of p.depends) if ((byId.get(d) || {}).kind === 'test') review.push(`${at}: a build phase depends on the test phase ${d}. Keep that only if what the tests find could change this phase's work.`);
      if (!p.expected && p.status === 'not started') review.push(`${at}: no expected time. scripts/times.mjs says how long similar phases really took.`);
      const steps = p.doneWhen.filter(d => !/quick check/i.test(d.text)).length;
      if (/^(build|test)$/.test(p.kind) && p.status === 'not started' && steps > 5) review.push(`${at}: ${steps} "Done when" items beside the quick check. More than five make a long session, and that is what costs most. Split it.`);
      if (p.findings.length > 6) review.push(`${at}: covers ${p.findings.length} findings. Consider splitting it.`);
    });
    // The shape of the whole plan.
    // A plan can have several rounds. Each one ends with its own publish phase, and an earlier round is published before the next begins.
    const releases = P.phases.filter(p => p.kind === 'publish'), round = Number(P.fm.round) || 1;
    if (!releases.length) fail.push('plan.md: a plan has a publish phase.');
    else if (P.phases[P.phases.length - 1].kind !== 'publish') fail.push('plan.md: the publish phase is the last phase.');
    if (releases.length > round) fail.push(`plan.md: ${releases.length} publish phases in round ${round}. Each round has exactly one, at its end; "round" at the top says which one this is.`);
    for (const p of releases.slice(0, -1)) if (p.status !== 'completed') fail.push(`${p.id}: phases follow this publish phase, so it has to be completed.`);
    const rounds = [[]]; for (const p of P.phases) { rounds[rounds.length - 1].push(p); if (p.kind === 'publish') rounds.push([]); }
    for (const part of rounds) {
      const builds = part.filter(p => p.kind === 'build'), tested = part.map(p => p.kind).lastIndexOf('test');
      // Phases added late come after the last test phase, and then nothing but the release proves them.
      if (tested > -1) { const late = part.slice(tested + 1).filter(p => p.kind === 'build'); if (late.length > 3 && late.some(p => p.status !== 'completed')) review.push(`${late.map(p => p.id).join(', ')}: ${late.length} build phases come after the last test phase ${part[tested].id}. Add a test phase after them, before the release.`); }
      if (!builds.length || tested > -1) continue;
      if (builds.length > 3) fail.push(`plan.md: ${builds.length} build phases (${builds.map(p => p.id).join(', ')}) and no test phase. Only up to three small ones are tested in the publish phase.`);
      else { const risky = builds.filter(p => p.status === 'not started' && /^(opus|fable)$/.test(p.model) && /^(high|xhigh|max)$/.test(p.effort)); if (risky.length) review.push(`${risky.map(p => p.id).join(', ')}: no test phase follows, and the model says that the work is not small. Add one unless a mistake here would be harmless.`); }
    }
    if (P.phases.filter(p => p.status === 'in progress').length > 1) fail.push('plan.md: more than one phase is in progress.');
    if (P.now.next && !/^none$/i.test(P.now.next) && !byId.has(P.now.next)) fail.push(`plan.md: Now names ${P.now.next} as next, which does not exist.`);
    for (const c of P.coverage) one(c.status, ITEM_STATUS, `Coverage ${c.id} Status`);
    // Coverage: every approved item is planned, built in a phase that lists it, and tested later.
    if (F) {
      const cov = new Map(P.coverage.map(c => [c.id, c]));
      for (const f of F.findings.filter(f => f.decision === 'approved')) {
        const c = cov.get(f.id), ph = byId.get(f.phase);
        if (!f.phase) {
          // Approved after the plan was written, and a plan change that gives it a place waits for the owner.
          if (P.changes.some(c => c.status === 'pending' && new RegExp(`\\b${f.id}\\b`).test(c.text))) review.push(`${f.id}: approved, and it gets its phase once the plan change that names it is approved.`);
          else fail.push(`${f.id}: approved but not given a phase.`);
          continue;
        }
        if (!ph) { fail.push(`${f.id}: its phase ${f.phase} does not exist.`); continue; }
        if (!ph.findings.includes(f.id)) fail.push(`${f.id}: phase ${f.phase} does not list it under Findings.`);
        if (!c) { fail.push(`${f.id}: approved but missing from the Coverage table.`); continue; }
        if (c.phase !== f.phase) fail.push(`${f.id}: Coverage says ${c.phase}, the finding says ${f.phase}.`);
        const t = byId.get(c.testedIn);
        if (!t || !['test', 'publish'].includes(t.kind)) fail.push(`${f.id}: "Tested in" must name a test or publish phase.`);
        else if (P.phases.indexOf(t) <= P.phases.indexOf(ph)) fail.push(`${f.id}: it is tested in ${c.testedIn}, which is not after ${f.phase}.`);
      }
      for (const c of P.coverage) if (!F.findings.some(f => f.id === c.id && f.decision === 'approved')) fail.push(`Coverage lists ${c.id}, which is not an approved item.`);
      const pending = F.findings.filter(f => f.decision === 'pending' || f.decision === 'discuss').map(f => f.id);
      if (pending.length) review.push(`Not decided yet: ${pending.join(', ')}. The plan covers approved items only.`);
    }
    for (const k of P.checks) {
      one(k.decision, ['pending', 'approved', 'change'], `${k.id} Decision`);
      for (const file of k.pictures.filter(Boolean)) {
        if (!/^pictures\/[\w.-]+\.(png|jpe?g|webp)$/i.test(file)) fail.push(`${k.id}: the picture "${file}" is not a png, jpg, or webp file directly in pictures/, named with letters, digits, dots, and dashes.`);
        else if (!fs.existsSync(path.join(dir, file))) fail.push(`${k.id}: the picture ${file} does not exist in the plan folder.`);
        else if (fs.statSync(path.join(dir, file)).size > 600 * 1024) review.push(`${k.id}: ${file} is over 600 KB. Save it smaller; it stays in the repository.`);
      }
    }
    const openChecks = P.checks.filter(k => k.decision !== 'approved').map(k => k.id);
    if (openChecks.length && P.fm.status === 'published') fail.push(`The plan is published while owner checks are still open: ${openChecks.join(', ')}.`);
    for (const q of P.questions) {
      if (!q.recommendation) fail.push(`${q.id}: a question to the owner carries a recommendation.`);
      if (!q.answer && !q.blocks) review.push(`${q.id}: an open question says what it blocks. Add "Blocks:" before "Answer:".`);
    }
    for (const m of P.messages) if (!m.handled) review.push(`${m.id}: a message of the owner with nothing after "Handled:". Say what was done with it.`);
    for (const t of P.tasks.filter(t => !t.done)) {
      const missing = [!t.before && '"Needed before:"', !t.help && '"Claude can:"'].filter(Boolean);
      if (missing.length) review.push(`${t.id}: an open task says when it is needed and how Claude can help. Add ${missing.join(' and ')}.`);
    }
  }

  // Later sessions read plan.md again and again, so the newest report is kept short. Older ones are left as they are.
  const latest = P && P.phases.find(p => p.id === (log.filter(l => /^(done|blocked)$/.test(l.kind) && /^P\d/.test(l.phase)).pop() || {}).phase);
  if (latest && latest.report) {
    const r = latest.report, size = JSON.stringify([r.changed, r.numbers, r.checks, r.forYou, r.detailsFile ? [] : r.details]).length;
    if (size > 3500) review.push(`${latest.id}: its report has ${size} characters. Keep the lines short and move lists to reports/${latest.id}.md, named under Details.`);
  }

  // ---------- log.md ----------
  if (!log.length) review.push('log.md has no dated line.');
  const untimed = log.filter(l => !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(l.when)).length;
  if (untimed) review.push(`log.md: ${untimed} line(s) have a date but no time. Write "YYYY-MM-DD HH:MM"; the page needs it for elapsed time and the quiet-phase warning.`);
  return { fail, review, counts: `${F ? F.findings.length : 0} findings, ${P ? P.phases.length : 0} phases${P ? '' : ' (no plan yet)'}` };
}

// ---------- Result, when this file is run by itself ----------
if (process.argv[1] && fs.realpathSync.native(process.argv[1]) === fs.realpathSync.native(fileURLToPath(import.meta.url))) {
  const dir = process.argv[2];
  if (!dir || !fs.existsSync(dir)) { console.error('Usage: node check.mjs <plan folder>'); process.exit(2); }
  const { fail, review, counts } = check(dir);
  if (fail.length) { console.log(`FAIL (${fail.length})`); fail.forEach(f => console.log('  - ' + f)); }
  if (review.length) { console.log(`REVIEW (${review.length})`); review.forEach(r => console.log('  - ' + r)); }
  if (!fail.length) console.log(`PASS: ${counts}.`);
  process.exit(fail.length ? 1 : 0);
}
