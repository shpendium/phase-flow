#!/usr/bin/env node
// Build the tracker page for one plan folder.
// Usage: node build.mjs <plan folder> --hash   print the record's fingerprint and build nothing
//        node build.mjs <plan folder>     build the page into .phase-flow/<plan>/ at the repository root
//        node build.mjs --clean           delete .phase-flow/ once the page has been published
// The built page is kept out of the plan folder and deleted after publishing, so a site build that copies
// project folders can never deploy it.
// The page is a view of the markdown record: it is rebuilt after every change and never edited by hand.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { readRecord, readCopied } from './lib.mjs';

const dir = process.argv[2];
const here = path.dirname(fileURLToPath(import.meta.url));
// This script runs from two places: the skill's scripts folder, or the copy the skill keeps beside the plans.
const inSkill = fs.existsSync(path.join(here, '..', 'assets', 'page', 'index.html'));
const buildRoot = path.join(process.cwd(), '.phase-flow');
if (dir === '--clean') { fs.rmSync(buildRoot, { recursive: true, force: true }); console.log('Removed .phase-flow/'); process.exit(0); }
if (!dir || !fs.existsSync(dir)) { console.error('Usage: node build.mjs <plan folder>'); process.exit(2); }
const rec = readRecord(dir);
if (!rec.findings && !rec.plan) { console.error('No findings.md or plan.md in ' + dir); process.exit(2); }

const F = rec.findings, P = rec.plan;
const fm = Object.assign({}, F ? F.fm : {}, P ? P.fm : {});
// A short fingerprint of the record files, and of answers.json once a plan has it. The page carries it, so any session can tell
// whether the published page was built from the record as it stands now.
const recordHash = crypto.createHash('sha256').update(['findings.md', 'plan.md', 'log.md'].map(f => {
  const p = path.join(dir, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n') : '';
}).concat(fs.existsSync(path.join(dir, 'answers.json')) ? [fs.readFileSync(path.join(dir, 'answers.json'), 'utf8').replace(/\r\n/g, '\n')] : []).join('\u0000')).digest('hex').slice(0, 12);
const now = new Date(), pad = n => String(n).padStart(2, '0');
const built = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
if (process.argv[3] === '--hash') { console.log(recordHash); process.exit(0); }
const planName = fm.plan || path.basename(path.resolve(dir));
// The plan folder as the sessions will see it: relative to the repository root, with forward slashes.
const relDir = path.relative(process.cwd(), path.resolve(dir)).split(path.sep).join('/') || '.';

// The fallback prompt for a session where the skill did not load. It is generated here, from the plan,
// so it always matches the current scope of the phase.
function fullPrompt(ph) {
  const list = (title, items) => (items.length ? `\n${title}:\n` + items.map(i => `- ${typeof i === 'string' ? i : i.text}`).join('\n') + '\n' : '');
  return [
    `You are running phase ${ph.id} ("${ph.title}") of the plan "${planName}" for ${fm.project || 'this project'}.`,
    `This prompt replaces the phase-flow skill for a session where the skill did not load.`,
    ``,
    `Work in: ${fm.workdir || 'the repository root'}${fm.branch ? `, on the branch ${fm.branch}` : ''}.`,
    `This phase is planned for the model "${ph.model}" at effort "${ph.effort}". Say which model you are running on; if it is weaker, stop and tell me. You cannot read your own effort level, so do not check it or stop because of it, whatever the rules below say about effort.`,
    ``,
    `Read first, in full: ${relDir}/plan.md. Then read ${relDir}/findings.md for ${ph.findings.join(', ') || 'context'}, and the last lines of ${relDir}/log.md.`,
    fm.artifact && !/^not published$/i.test(fm.artifact) ? `Tracker page: ${fm.artifact}` : '',
    ``,
    `Before changing anything: confirm ${ph.depends.length ? ph.depends.join(' and ') + (ph.depends.length > 1 ? ' are' : ' is') + ' completed' : 'no earlier phase is still in progress'}, the working folder is clean, and the branch is right. Then set this phase to "in progress" in plan.md, record the base commit, add a "start" line to log.md, and update the tracker page so it shows the phase as started.`,
    ``,
    `Goal: ${ph.goal}`,
    list('In scope', ph.inScope) + list('Not in this phase', ph.notIn) + list('Done when', ph.doneWhen),
    P.rules.length ? 'Rules for every phase:\n' + P.rules.map((r, i) => `${i + 1}. ${r}`).join('\n') + '\n' : '',
    `Ask me right away, as a numbered list with a recommendation for each item, when a decision is mine.`,
    `The plan carries its own tools. After changing the record, run "node ${toolsRel}/check.mjs ${relDir}" and fix what it reports. Then run "node ${toolsRel}/build.mjs ${relDir}", publish .phase-flow/${planName}/index.html and data.json to the tracker page with your artifact tools, and run "node ${toolsRel}/build.mjs --clean". If you cannot publish, say so plainly in your last message.`,
    ``,
    `At the end: tick the "Done when" items that are met, write the Report in plan.md (what changed, numbers, checks, for me, next), update the Coverage table and the Now section, add your lines to log.md, commit${/^yes$/i.test(fm.remote || '') ? ', and push the branch' : ''}. Set the phase to "completed", "partial", or "blocked" with the reason. Then tell me in three sentences where things stand. Do not start the next phase.`
  ].filter(l => l !== '').join('\n').replace(/\n{3,}/g, '\n\n');
}

// The plan's own copy of the tools. It lets a session where the skill did not load still check the record
// and rebuild the page. The skill refreshes it on every build, so it never falls behind.
const toolsDir = path.join(path.dirname(path.resolve(dir)), '.tools');
const toolsRel = path.relative(process.cwd(), toolsDir).split(path.sep).join('/');
if (inSkill) {
  fs.mkdirSync(toolsDir, { recursive: true });
  for (const f of ['lib.mjs', 'build.mjs', 'check.mjs', 'answers.mjs']) fs.copyFileSync(path.join(here, f), path.join(toolsDir, f));
  fs.copyFileSync(path.join(here, '..', 'assets', 'page', 'index.html'), path.join(toolsDir, 'index.html'));
}

// The session an automatic run should start from: the strongest model and highest effort any remaining phase needs.
const MODELS = ['haiku', 'sonnet', 'opus', 'fable'], EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];
const left = (P ? P.phases : []).filter(p => p.kind !== 'gate' && p.status !== 'completed' && p.model);
const autoStart = left.length ? `claude --model ${left.map(p => p.model).sort((a, b) => MODELS.indexOf(b) - MODELS.indexOf(a))[0]} --effort ${left.map(p => p.effort).sort((a, b) => EFFORTS.indexOf(b) - EFFORTS.indexOf(a))[0]}` : '';

const phases = (P ? P.phases : []).map(ph => {
  const gate = ph.kind === 'gate';
  return Object.assign({}, ph, {
    // The command always names the plan, so a repository with several plans is never ambiguous.
    command: gate ? '' : `/phase-flow run ${planName} ${ph.id}`,
    startLine: gate || !ph.model ? '' : `claude --model ${ph.model} --effort ${ph.effort}`,
    fullPrompt: gate ? '' : fullPrompt(ph)
  });
});

const data = {
  meta: {
    plan: planName, project: fm.project || '', title: (P && P.title) || (F && F.title) || planName,
    round: Number(fm.round) || 1, status: fm.status || '', branch: fm.branch || '', base: fm.base || '', remote: fm.remote || '',
    updated: fm.updated || '', skill: fm.skill || '', folder: relDir, recordHash, built, autoStart, autoCommand: P ? `/phase-flow auto ${planName}` : '',
    // Before the plan exists, the next step is to decide on the findings and then write the plan.
    planCommand: P ? '' : `/phase-flow plan ${planName}`,
    // Copies the owner's answers from the page into the record and does nothing else.
    syncCommand: `/phase-flow sync ${planName}`, sample: /^yes$/i.test(fm.sample || '')
  },
  now: P ? P.now : { text: 'The review is written. Decide on the findings below; the plan is written after that.', next: '', waiting: 'Your decisions on the findings.' },
  scope: F ? F.scope : { areas: [], coverage: '', depth: '', notReviewed: '' },
  method: F ? F.method : { checked: [], notRun: [] },
  summary: F ? F.summary : '', keep: F ? F.keep : [], baseline: F ? F.baseline : [],
  facts: P ? P.facts : [],
  phases,
  findings: F ? F.findings : [],
  decisions: P ? P.decisions : [], questions: P ? P.questions : [], tasks: P ? P.tasks : [], checks: P ? P.checks : [], messages: P ? P.messages : [],
  changes: P ? P.changes : [], handChecks: P ? P.handChecks : [],
  log: rec.log,
  // The owner's answers that are already in the record. For these the page shows the record, not the stored answer.
  copied: readCopied(dir)
};

const out = path.join(buildRoot, planName);
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'data.json'), JSON.stringify(data, null, 1) + '\n');
const template = inSkill ? path.join(here, '..', 'assets', 'page', 'index.html') : path.join(here, 'index.html');
fs.copyFileSync(template, path.join(out, 'index.html'));
// A page folder left inside the plan folder by version 0.10 is removed, for the same reason.
fs.rmSync(path.join(dir, 'page'), { recursive: true, force: true });
console.log(`Page built: ${path.relative(process.cwd(), out).split(path.sep).join('/')}/index.html and data.json (${data.findings.length} findings, ${phases.length} phases, ${data.log.length} log lines). Record fingerprint: ${recordHash}.`);
