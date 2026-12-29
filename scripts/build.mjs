#!/usr/bin/env node
// Build the tracker page for one plan folder.
// Usage: node build.mjs <plan folder> --hash   print the record's fingerprint and build nothing
//        node build.mjs <plan folder>     build the page into .phase-flow/<plan>/ at the repository root
//        node build.mjs <plan folder> --prompt P03 | --verify P03 <level>   print the prompt of a helper
//        node build.mjs --clean           delete .phase-flow/ once the page has been published
// The built page is kept out of the plan folder and deleted after publishing, so a site build that copies
// project folders can never deploy it.
// The page is a view of the markdown record: it is rebuilt after every change and never edited by hand.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { readRecord, readCopied, copyTools } from './lib.mjs';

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
}).concat((P ? P.phases : []).map(p => p.report && p.report.detailsFile).filter(f => f && fs.existsSync(path.join(dir, f))).map(f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n')))
  .concat(fs.existsSync(path.join(dir, 'answers.json')) ? [fs.readFileSync(path.join(dir, 'answers.json'), 'utf8').replace(/\r\n/g, '\n')] : []).join('\u0000')).digest('hex').slice(0, 12);
const now = new Date(), pad = n => String(n).padStart(2, '0');
const built = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
if (process.argv[3] === '--hash') { console.log(recordHash); process.exit(0); }
const planName = fm.plan || path.basename(path.resolve(dir));
// The plan folder as the sessions will see it: relative to the repository root, with forward slashes.
const relDir = path.relative(process.cwd(), path.resolve(dir)).split(path.sep).join('/') || '.';

// The prompt that starts a phase. It is generated here, from the plan, so it always matches the phase as it is now.
// It serves two readers: a session where the skill did not load, which the owner starts by hand, and the helper that
// does the phase in an automatic run ("helper"). The brief it names holds everything else.
const tool = (name, rest) => `node ${toolsRel}/${name}.mjs ${relDir}${rest ? ' ' + rest : ''}`;
const page = fm.artifact && !/^not published$/i.test(fm.artifact) ? fm.artifact : '';
const quick = P ? (P.facts.find(x => /^quick check$/i.test(x[0])) || [])[1] : '';
const QUICK = `the quick check${quick ? ` (${quick})` : ''}. A command in it runs on its own, with no cd, redirect, or second command joined to it, because joined commands are often refused. If it is refused all the same, try once more as plainly as possible before you call it not run.`;
function fullPrompt(ph, helper) {
  const steps = [
    `Read the brief first: ${tool('brief', ph.id)}\nIt holds the scope, the limits, the "Done when" list, the findings, the facts of the repository, the rules, and the decisions. It stands in for reading plan.md, findings.md, and log.md, which are long: open those only for what the brief does not answer, and only the lines you need. If the command does not work, read the section "${ph.id}" and everything outside "Phases" in ${relDir}/plan.md, and the findings it names in ${relDir}/findings.md.`,
    !helper && page && `The tracker page is ${page}. If your artifact tools can read its database, copy my new answers first: save its collection "owner" (limit 1000) to a file outside the repository, run "${tool('answers', '<file> --apply')}", and do what it lists under TO DO.`,
    helper ? 'The phase is already marked as started. Leave its start date and base commit as they are, publish no page, and copy no answers from it.' + (ph.kind === 'publish' ? '' : ' Push nothing: that follows once your work is checked.') + ' Items that are ticked already are done: go on from the first one that is not.'
      : `Then run "${tool('record', 'start ' + ph.id)} --page". It refuses to start on the wrong branch, with uncommitted files, or before the phases this one depends on. Publish the page, and commit the record: ${tool('record', `save "Plan: ${ph.id} started"`)}`,
    `Do only what is in scope. Something else that looks wrong becomes a finding and is not fixed. A finding whose evidence is not "confirmed" is reproduced before it is fixed.`,
    `Each time a "Done when" item is met: ${tool('record', `tick ${ph.id} <number> "what was met"`)}${page ? `\nIf you have an artifact database tool that writes, report it on the tracker page ${page} too: the document live/${ph.id}-<number> with "text" (what was met, one sentence) and "at" (from date -u +%Y-%m-%dT%H:%M:%SZ). Read the version of an existing document before overwriting it. Without such a tool go on and do not mention it.` : ''}`,
    `Every change a visitor can read or see becomes an owner check: fill in the form that ${tool('record', 'form K')} prints, in a file, and add it with ${tool('record', 'add K <file>')}. The same way "form F" and "add F" write a finding. If you can take pictures and the change is seen rather than read, take the same part of the screen before and after, with sample data only, keep each under 600 KB, and write where they lie into the bullets "Picture before" and "Picture after": "add K" copies them into the record under the right name.`,
    `Commit in small steps, staging files by name. Never force-push${ph.kind === 'publish' ? ('. Merge, push to the base branch, and deploy only ' + (helper ? 'when the session that started you wrote that the owner chose this for the run, and nothing failed' : 'after my clear yes in this conversation, once I have read exactly what goes live and how it can be undone')) : ', never push to the base branch, and never deploy'}. No commit message describes a security problem that is not yet released, only what was tightened.`,
    helper ? `You cannot ask the owner. A decision that is theirs becomes a question: ${tool('record', `add Q "${ph.id} · the question · Recommendation: … · Blocks: …"`)}. Finish what it does not touch, end the phase as blocked or partial, and stop. New wording is not such a decision: choose the best and add an owner check.`
      : 'Ask me right away, as a numbered list with a recommendation for each item and what it blocks, when a decision is mine. When the phase takes long, tell me about every 30 minutes how far it is and that nothing is needed from me.',
    `At the end run ${QUICK} Then write the report into a file outside the repository, in the form that ${tool('record', 'form report')} prints: about twelve short lines in all, everything measured. A longer list goes into ${relDir}/reports/${ph.id}.md, one item per line, and "- Details: reports/${ph.id}.md" names it. Then run: ${tool('record', `finish ${ph.id} completed <file> --now "where the plan stands" --waiting "what the owner must do, or none"`)}. Use partial or blocked, with the reason, when items are not met. Commit the record: ${tool('record', `save "Plan: ${ph.id} completed"${!helper && /^yes$/i.test(fm.remote || '') ? ' --push' : ''}`)}. If you sign your commits with a line such as Co-Authored-By, add --trailer "that line".`,
    helper && 'Hand over a long phase. When "tick" says that more than 45 minutes have passed since the phase was taken up, and two or more items are still open: commit what is finished, leave the folder clean and the quick check passing, do not run "finish", and end with STATUS: handover. A fresh helper goes on from the first open item. A session that has grown long costs more with every step.',
    helper && 'However the phase ends, leave the folder clean and the quick check passing. If unfinished work breaks it, take that part back with git revert, name the commits in the report, and end the phase as partial.'
  ].filter(Boolean);
  return [
    `You are running phase ${ph.id} ("${ph.title}") of the plan "${planName}" for ${fm.project || 'this project'}.${helper ? '' : ' This prompt replaces the phase-flow skill for a session where the skill did not load.'}`,
    `Work in: ${fm.workdir || 'the repository root'}${fm.branch ? `, on the branch ${fm.branch}` : ''}.`,
    helper ? 'The session that started you set your model and effort. Do not state, check, or guess your effort level, and never stop because of it, whatever the plan says about effort. Start no helpers.'
      : `This phase is planned for the model "${ph.model}" at effort "${ph.effort}". Say which model you are running on; if it is weaker, stop and tell me. You cannot read your own effort level, so do not check it or stop because of it, whatever the plan's rules say about effort.`,
    '', `Goal: ${ph.goal}`, '', ...steps.map((t, i) => `${i + 1}. ${t}`), '', SMALL, '',
    `The record tool checks the record and says what fails; run it without a command to see all its commands.${helper ? '' : ` Any command that changes the record builds the page too with --page. Update it when the phase starts, when it is blocked, and when it ends: publish .phase-flow/${planName}/data.json to the tracker page with your artifact tools, then "save" the record, which also deletes the built page. If you cannot publish, say so in your last message.`}`,
    '',
    helper ? 'End with exactly this. STATUS: completed, partial, blocked, or handover. SUMMARY: three sentences at most. COMMITS: hashes or none. QUESTIONS: the exact questions for the owner, or none. NEW FINDINGS: IDs or none.'
      : 'Your last message tells me, in this order and in plain words: where it stands; what you need from me, with your recommendation and what each item blocks; what goes on without it; what you could do or prepare for me; and the one next step. The details come after that. Do not start the next phase.'
  ].join('\n').replace(/\n{3,}/g, '\n\n');
}
// The prompt of the second helper, which checks the work and did not write it.
const LEVELS = {
  light: 'Read the changes, check each "Done when" item, and run the quick check.',
  standard: 'Read the changes and the code around them, check each "Done when" item, run the quick check, and try the behavior where it can be run.',
  strong: 'Read the changes and the code around them, check each "Done when" item, run the quick check, and try the behavior. Then try to break it: wrong input, a missing right, two requests at once, an interruption halfway. A new test must fail without the change: confirm that in a separate git worktree of the base commit outside the project folder, and remove it afterwards.'
};
const verifyPrompt = (ph, level) => [
  `You check phase ${ph.id} ("${ph.title}") of the plan "${planName}". You did not write this code. Assume that the report of the builder may be wrong.`,
  `Work in: ${fm.workdir || 'the repository root'}. Change no file in the project, and run nothing that changes a file, a branch, a database, or an outside service. Start no helpers.`,
  '', `1. Read the brief: ${tool('brief', ph.id)}. It holds the scope, the "Done when" list, the findings, and the builder's report. Open the full record only for what it does not answer.`,
  `2. Look at the work: git diff --stat ${ph.baseCommit || '<base commit>'}..HEAD, then the changes file by file.`,
  `3. ${LEVELS[level]} Do not repeat a long run whose result you can prove from what is there.`,
  '4. Fail the phase only for one of these: a "Done when" item is not met; something that worked is broken; the change goes outside the scope of the phase. Give the evidence: the file and line, or the command and its output. Everything else is a remark. A remark never fails a phase.',
  `5. Run ${QUICK}`,
  '6. Read each changed file whole once, also the parts this phase did not touch. If something there could harm visitors or the owner (a password or personal data that leaks, a missing right, lost data, a page that does not work) and findings.md does not name it (search for it), report it as a remark that starts with SERIOUS, with the file and line. It does not fail the phase.',
  '', SMALL, '', 'End with VERDICT: pass or fail, then one line of evidence per item, then REMARKS or none.'
].join('\n');
// Everything a session has read is paid for again with every later step, so what is not needed stays out.
const SMALL = 'Keep what you read small. Search first and read only the lines you need; read a file once. Run a short check plainly, exactly as the plan writes it. Send the output of a test suite, a build, or another command that prints a lot to a file outside the repository and look at its end, for example `npm test > /tmp/t.txt 2>&1; echo "exit $?"; tail -n 15 /tmp/t.txt`; when it fails, search that file for the failures. If a command written like that is refused, run it plainly: a check is never left out for this. Look at `git diff --stat` before a diff. This is about output only: run every check the phase asks for, and read whatever you need to be sure.';

// The plan's own copy of the tools. It lets a session where the skill did not load still check the record
// and rebuild the page. The skill refreshes it when a phase starts and on every build, so it never falls behind.
const toolsDir = path.join(path.dirname(path.resolve(dir)), '.tools');
const toolsRel = path.relative(process.cwd(), toolsDir).split(path.sep).join('/');
copyTools(dir);

// The prompts of the helpers, printed for the helper itself: node build.mjs <plan folder> --prompt P03
//                                                           node build.mjs <plan folder> --verify P03 light|standard|strong
if (/^--(prompt|verify)$/.test(process.argv[3] || '')) {
  const ph = P && P.phases.find(p => p.id === process.argv[4] && p.kind !== 'gate'), level = process.argv[5];
  if (!ph || (process.argv[3] === '--verify' && !LEVELS[level])) { console.error('Usage: node build.mjs <plan folder> --prompt P03, or --verify P03 light|standard|strong'); process.exit(2); }
  console.log(process.argv[3] === '--prompt' ? fullPrompt(ph, true) : verifyPrompt(ph, level)); process.exit(0);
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
    sample: /^yes$/i.test(fm.sample || '')
  },
  now: P ? P.now : { text: 'The review is written. Decide on the findings; the plan is written after that.', next: '', waiting: 'Your decisions on the findings.' },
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
// The pictures of the owner checks go with the page.
const pictures = [...new Set(data.checks.flatMap(k => k.pictures))].filter(f => f && fs.existsSync(path.join(dir, f)));
if (pictures.length) fs.mkdirSync(path.join(out, 'pictures'), { recursive: true });
for (const f of pictures) fs.copyFileSync(path.join(dir, f), path.join(out, f));
// A page folder left inside the plan folder by version 0.10 is removed, for the same reason.
fs.rmSync(path.join(dir, 'page'), { recursive: true, force: true });
console.log(`Page built: ${path.relative(process.cwd(), out).split(path.sep).join('/')}/index.html and data.json${pictures.length ? ', ' + pictures.join(', ') : ''} (${data.findings.length} findings, ${phases.length} phases, ${data.log.length} log lines). Record fingerprint: ${recordHash}.`);
