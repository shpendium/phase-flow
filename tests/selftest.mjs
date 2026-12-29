#!/usr/bin/env node
// Self-test for the repository. Run from the repository root: node tests/selftest.mjs
// It confirms seven things, so a change cannot break the skill unnoticed:
//   1. the bundled example passes the checker,
//   2. the checker still rejects a broken record, accepts an approved request, and the pictures and times are right,
//   3. text in the record is read in full,
//   4. an answer from the page is copied into the record once,
//   5. the tracker page builds from the example,
//   6. the brief, the record tool, and the prompts of the helpers fit the plan,
//   7. the version is the same everywhere it is written.
// It has three parts that share nothing, so they run at the same time. One alone: node tests/selftest.mjs checker | record | rest
// How the page behaves in a browser is tested by tests/pagetest.mjs, and the work in a git repository by tests/worktest.mjs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseFindings, parsePlan, worked } from '../scripts/lib.mjs';
import { check } from '../scripts/check.mjs';

const PARTS = ['checker', 'record', 'rest'], part = process.argv[2];
if (!part) {
  const all = await Promise.all(PARTS.map(p => new Promise(done => {
    const c = spawn(process.execPath, [fileURLToPath(import.meta.url), p]); let out = '';
    c.stdout.on('data', x => { out += x; }); c.stderr.on('data', x => { out += x; }); c.on('close', code => done({ p, code, out }));
  })));
  const count = re => all.reduce((n, r) => n + (r.out.match(re) || []).length, 0), good = count(/^ok    /gm), bad = count(/^FAIL  /gm), broken = all.filter(r => r.code !== 0 && !/^FAIL  /m.test(r.out));
  all.forEach(r => console.log(r.out.replace(/\n+(All \d+ checks passed|\d+ failed, \d+ passed)\s*$/, '')));
  broken.forEach(r => console.log(`FAIL  the part "${r.p}" ended early`));
  console.log(bad + broken.length ? `\n${bad + broken.length} failed, ${good} passed` : `\nAll ${good} checks passed`);
  process.exit(bad + broken.length ? 1 : 0);
}
if (!PARTS.includes(part)) { console.error('The parts are: ' + PARTS.join(', ')); process.exit(2); }

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const example = path.join(root, 'assets', 'example');
const problems = [];
let passed = 0;
const ok = (name, condition, detail = '') => {
  if (condition) { passed++; console.log('ok    ' + name); }
  else { problems.push(name); console.log('FAIL  ' + name + (detail ? '\n      ' + detail : '')); }
};
// Run one of the skill's scripts and return its exit code and output. The checker is called directly, because starting a
// program for each of its many cases takes most of the time; the command itself is tested once with a good and once with a broken record.
const run = (script, args, cwd = root) => {
  if (script === 'check.mjs') { const { fail, review, counts } = check(args[0]); return { code: fail.length ? 1 : 0, out: [...fail, ...review, fail.length ? '' : `PASS: ${counts}.`].join('\n') }; }
  return command(script, args, cwd);
};
const command = (script, args, cwd = root) => {
  const r = spawnSync(process.execPath, [path.join(root, 'scripts', script), ...args], { cwd, encoding: 'utf8' });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
};
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

if (part === 'checker') {
// 1. The example is the reference record. If it fails, the templates and the checker disagree.
const good = run('check.mjs', [example]);
ok('the example passes the checker', good.code === 0, good.out.trim());
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-flow-command-')); fs.cpSync(example, tmp, { recursive: true });
  const fine = command('check.mjs', [tmp]), file = path.join(tmp, 'plan.md'); fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^- Effort:\s*\S+/m, '- Effort: enormous'));
  const broken = command('check.mjs', [tmp]); fs.rmSync(tmp, { recursive: true, force: true });
  ok('the checker as a command says pass or fail', fine.code === 0 && /^PASS: /m.test(fine.out) && broken.code === 1 && /^FAIL \(1\)/.test(broken.out), fine.out + broken.out);
}

// 2. Break a copy of the example in one way at a time. The checker must refuse each one.
//    A checker that passes everything is worse than no checker, so this is tested as well.
const breakages = [
  ['an invalid effort level', 'plan.md', t => t.replace(/^- Effort:\s*\S+/m, '- Effort: enormous')],
  ['a second publish phase', 'plan.md', t => t.replace(/^- Kind:\s*build\b/m, '- Kind: publish')],
  ['a dependency on a phase that does not exist', 'plan.md', t => t.replace(/^- Depends on: P01$/m, '- Depends on: P99')],
  ['an approved item with no row in the coverage table', 'plan.md', t => t.replace(/^\| F-001 \|.*\n/m, '')],
  ['an unknown plan status', 'plan.md', t => t.replace(/^status: .*$/m, 'status: nearly there')],
  ['an unknown findings status', 'findings.md', t => t.replace(/^status: .*$/m, 'status: nearly there')],
  ['an unknown status in the coverage table', 'plan.md', t => t.replace(/^(\| F-001 \|.*\| )\w+ \|$/m, '$1nearly there |')],
];
for (const [name, file, change] of breakages) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-flow-'));
  fs.cpSync(example, tmp, { recursive: true });
  const target = path.join(tmp, file);
  // Normalise line endings first, so the patterns behave the same on Windows.
  const before = fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
  const after = change(before);
  if (after === before) ok('the test for ' + name + ' still matches the example', false, 'The pattern found nothing to change. Update tests/selftest.mjs.');
  else {
    fs.writeFileSync(target, after);
    const r = run('check.mjs', [tmp]);
    ok('the checker rejects ' + name, r.code === 1, 'exit code ' + r.code);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}

// An approved request must pass exactly like an approved finding: turn F-001 into a request and check again.
const asRequest = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-flow-request-'));
for (const [file, change] of [
  ['findings.md', t => t.replace(/### F-001 [\s\S]*?(?=\n### )/, m => m.replace('F-001', 'R-901').replace(/^- Type: .*$/m, '- Type: request').replace(/^- Severity: .*$/m, '- Priority: must'))],
  ['plan.md', t => t.replace(/F-001/g, 'R-901')],
  ['log.md', t => t]
]) fs.writeFileSync(path.join(asRequest, file), change(read('assets/example/' + file).replace(/\r\n/g, '\n')));
for (const d of ['pictures', 'reports']) fs.cpSync(path.join(example, d), path.join(asRequest, d), { recursive: true });
const requested = run('check.mjs', [asRequest]);
ok('the checker accepts an approved request', requested.code === 0 && parsePlan(path.join(asRequest, 'plan.md')).coverage.some(c => c.id === 'R-901'), requested.out.trim());
fs.rmSync(asRequest, { recursive: true, force: true });

// An item approved after the plan was written passes only while a plan change that names it waits for the owner.
const late = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-flow-late-'));
fs.cpSync(example, late, { recursive: true });
const lateFindings = path.join(late, 'findings.md'), latePlan = path.join(late, 'plan.md');
fs.writeFileSync(lateFindings, fs.readFileSync(lateFindings, 'utf8').replace(/\r\n/g, '\n').replace(/### F-007 [\s\S]*?(?=\n### )/, m => m.replace('- Decision: pending', '- Decision: approved')));
ok('the checker rejects an approved item without a phase', run('check.mjs', [late]).out.includes('F-007: approved but not given a phase'));
fs.writeFileSync(latePlan, fs.readFileSync(latePlan, 'utf8').replace(/\r\n/g, '\n').replace(/^## Plan changes$/m, '## Plan changes\n\n- C-950 · 2026-12-18 · proposed by status · Add F-007 in a new phase · pending'));
const waits = run('check.mjs', [late]);
ok('the checker accepts it while its plan change waits', waits.code === 0, waits.out.trim());
fs.rmSync(late, { recursive: true, force: true });

// The pictures of a check exist, and the build puts them beside the page.
const shots = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-flow-pictures-'));
const shotPlan = path.join(shots, 'docs', 'plans', 'example'), shotFile = path.join(shotPlan, 'plan.md');
fs.cpSync(example, shotPlan, { recursive: true });
const withPicture = name => fs.writeFileSync(shotFile, fs.readFileSync(path.join(example, 'plan.md'), 'utf8').replace(/\r\n/g, '\n').replace('- Picture after: pictures/K-003-after.png', '- Picture after: ' + name));
withPicture('pictures/K-003-missing.png');
ok('the checker rejects a picture that does not exist', run('check.mjs', [shotPlan]).code === 1);
withPicture('../secret.png');
ok('the checker rejects a picture from outside the plan', run('check.mjs', [shotPlan]).code === 1);
withPicture('pictures/K-003-after.png');
const shotCheck = run('check.mjs', [shotPlan]); run('build.mjs', [shotPlan], shots);
ok('a picture goes with the page', shotCheck.code === 0 && fs.existsSync(path.join(shots, '.phase-flow', fs.readdirSync(path.join(shots, '.phase-flow'))[0], 'pictures', 'K-003-after.png')), shotCheck.out.trim());
fs.rmSync(shots, { recursive: true, force: true });

// The time of a phase leaves out waiting and long silences, and includes the check after it.
const lines = [['22:00', 'start'], ['22:50', 'done'], ['23:00', 'check'], ['23:10', 'blocked']].map(l => ['2026-12-01 ' + l[0], l[1]]).concat([['2026-12-02 09:00', 'decision'], ['2026-12-02 09:10', 'resumed'], ['2026-12-02 09:30', 'checkpoint'], ['2026-12-02 15:00', 'checkpoint'], ['2026-12-02 15:10', 'done'], ['2026-12-02 15:40', 'decision']]);
const minutes = worked(lines.map(l => ({ when: l[0], phase: 'P01', kind: l[1] })), 'P01');
ok('waiting and long silences are not counted as work', minutes === 100, 'found ' + minutes);
const times = run('times.mjs', [path.join(root, 'assets')]);
ok('planned and real times are compared', times.code === 0 && /P02 build: planned 60 min, took 52 min/.test(times.out), times.out.trim());

// 3. What the owner or a session wrote must never be cut short on its way to the page.
const texts = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-flow-text-'));
fs.writeFileSync(path.join(texts, 'plan.md'), `# Plan

## Owner checks

### K-001 · P01 · Title

- Note: first line
  second line

## Questions for the owner

- Q-001 · P02 · Red · or blue? · Recommendation: Blue · the calm one. · Answer: Red · please.

## Owner tasks

- [ ] T-001 · Send A · and B. · Needed before: P05

## Owner messages

- M-1 · 2026-12-18 · Part one · part two
  - a second line · Handled: recorded · as D-003.
- M-2 · 2026-12-18 · Not handled yet

## Plan changes

- C-001 · 2026-12-18 · proposed by P03 · Split it · it is too large · pending
`);
fs.writeFileSync(path.join(texts, 'findings.md'), '# Review\n\n## Findings\n\n### F-001 · Title\n\n- Type: defect\n\n**Problem.** One\nwrapped.\n\nSecond paragraph:\n- a\n- b\n\n**Fix.** Do it.\n');
const tp = parsePlan(path.join(texts, 'plan.md')), tf = parseFindings(path.join(texts, 'findings.md')).findings[0];
const same = (name, got, want) => ok(name, JSON.stringify(got) === JSON.stringify(want), 'found ' + JSON.stringify(got));
same('a message keeps its separators and lines', tp.messages.map(m => [m.text, m.handled]), [['Part one · part two\n- a second line', 'recorded · as D-003.'], ['Not handled yet', '']]);
same('a question keeps its separators', [tp.questions[0].text, tp.questions[0].recommendation, tp.questions[0].answer], ['Red · or blue?', 'Blue · the calm one.', 'Red · please.']);
same('a task keeps its separators', [tp.tasks[0].text, tp.tasks[0].before], ['Send A · and B.', 'P05']);
same('a plan change keeps its separators', [tp.changes[0].text, tp.changes[0].status], ['Split it · it is too large', 'pending']);
same('a note keeps its second line', tp.checks[0].note, 'first line second line');
same('a finding keeps its second paragraph', tf.paras, [['Problem', 'One wrapped.\n\nSecond paragraph:\n- a\n- b'], ['Fix', 'Do it.']]);
fs.rmSync(texts, { recursive: true, force: true });

// What an open item blocks and how Claude can help is read, and its absence is pointed out. Older records stay readable.
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-flow-items-')), file = path.join(tmp, 'plan.md');
  fs.cpSync(example, tmp, { recursive: true });
  const whole = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'), P = parsePlan(file), q = P.questions[0], t = P.tasks[0];
  ok('a question keeps its recommendation, what it blocks, and its answer apart', q.recommendation === 'Translate it; it is one sentence.' && q.blocks.startsWith('nothing until the release') && q.answer === '', JSON.stringify(q));
  ok('a task keeps when it is needed and how Claude can help apart', t.before === 'P06' && t.help.startsWith('guide you:'), JSON.stringify(t));
  fs.writeFileSync(file, whole.replace(/ · Blocks: .*? · Answer:/, ' · Answer: Yes · and soon').replace(/ · Claude can: .*/g, ''));
  const old = parsePlan(file), r = run('check.mjs', [tmp]);
  ok('a record without these fields is read as before', old.questions[0].recommendation === 'Translate it; it is one sentence.' && old.questions[0].answer === 'Yes · and soon' && old.tasks[0].before === 'P06', JSON.stringify([old.questions[0], old.tasks[0]]));
  ok('the checker points out an open task without help, and lets the record pass', r.code === 0 && /T-001: an open task .*"Claude can:"/.test(r.out), r.out.trim());
  fs.writeFileSync(file, whole.replace(/ · Blocks: .*? · Answer:/, ' · Answer:'));
  ok('the checker points out an open question that does not say what it blocks', /Q-001: an open question says what it blocks/.test(run('check.mjs', [tmp]).out));
  fs.rmSync(tmp, { recursive: true, force: true });
}

}

// The commands that keep the record. One plan is taken through its life, on a copy with Windows line endings.
if (part === 'record') {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-flow-record-')), dir = path.join(repo, 'docs', 'plans', 'x');
  fs.cpSync(example, dir, { recursive: true });
  for (const f of ['plan.md', 'findings.md', 'log.md']) fs.writeFileSync(path.join(dir, f), fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r?\n/g, '\r\n'));
  const git = (...a) => spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'core.autocrlf=false', ...a], { cwd: repo, encoding: 'utf8' }).stdout.trim();
  const rec = (...a) => run('record.mjs', [dir, ...a], repo), P = () => parsePlan(path.join(dir, 'plan.md')), F = () => parseFindings(path.join(dir, 'findings.md')).findings;
  const by = (L, id) => L.find(x => x.id === id), raw = f => fs.readFileSync(path.join(dir, f), 'utf8'), note = path.join(repo, '.git', 'report.txt');
  git('init', '-q', '-b', P().fm.branch); git('add', '.'); git('commit', '-q', '-m', 'Start');
  const same = raw('plan.md') + raw('log.md');
  ok('a wrong command changes nothing', [rec('start', 'P05'), rec('tick', 'P03', '9', 'x'), rec('finish', 'P03', 'completed', note, '--now', 'x'), rec('log', 'P03', 'change', 'x'), rec('fly')].every(r => r.code === 2 && /^Nothing was changed\./.test(r.out)) && raw('plan.md') + raw('log.md') === same);
  const todo = by(P().phases, 'P03').doneWhen.map((d, i) => (d.done ? 0 : i + 1)).filter(Boolean).join(',');
  const ticked = rec('tick', 'P03', todo, 'Everything is met.');
  ok('ticking an item is recorded with the time', ticked.code === 0 && by(P().phases, 'P03').doneWhen.every(d => d.done) && /\d\d:\d\d · P03 · checkpoint · Everything is met\.\r\n$/.test(raw('log.md')), ticked.out);
  fs.writeFileSync(path.join(repo, 'app.txt'), 'x'); git('add', 'app.txt'); git('commit', '-q', '-m', 'Work');
  rec('set', 'P03', 'Base commit', git('rev-parse', '--short', 'HEAD~1'));
  for (const c of P().coverage.filter(c => c.testedIn === 'P03')) rec('set', c.id, 'Status', 'fixed');
  fs.writeFileSync(note, '- What changed:\n  - Checks for two phases.\n- Numbers:\n  - 4 checks.\n- Checks:\n  - All pass.\n- For you:\n  - Nothing to decide.\n- Next: P04\n');
  const fin = rec('finish', 'P03', 'completed', note, '--now', 'Phase 3 is done. You choose the design.', '--next', 'P04', '--waiting', 'the design (P04)'), p3 = by(P().phases, 'P03');
  ok('finishing a phase writes its report, commits, and Now', fin.code === 0 && p3.status === 'completed' && p3.report.numbers[0] === '4 checks.' && p3.commits.length === 1 && p3.commits[0] === git('rev-parse', '--short', 'HEAD') && P().now.next === 'P04' && P().now.waiting === 'the design (P04)' && P().now.text.startsWith('Phase 3 is done.'), fin.out + JSON.stringify([p3.commits, P().now]));
  ok('finishing a test phase marks what it proved, in both files', P().coverage.filter(c => c.testedIn === 'P03').every(c => c.status === 'verified' && by(F(), c.id).status === 'verified'));
  const gate = rec('gate', 'P04', 'Option 2'); ok('a step of the owner is completed with its decision', gate.code === 0 && by(P().phases, 'P04').status === 'completed' && P().decisions.at(-1).text === 'Option 2' && P().decisions.at(-1).by === 'decided by the owner', gate.out);
  const q = rec('decide', 'Q-001', 'The page gets a translated description'); ok('an answered question moves to the decisions', q.code === 0 && !P().questions.length && /translated description \(Q-001\)/.test(P().decisions.at(-1).text), q.out);
  const start = rec('start', 'P05'); ok('starting a phase records its date and base commit', start.code === 0 && by(P().phases, 'P05').status === 'in progress' && by(P().phases, 'P05').baseCommit === git('rev-parse', '--short', 'HEAD') && P().now.next === 'P05', start.out);
  rec('add', 'Q', 'P05 · Which year comes first? · Recommendation: The newest. · Blocks: nothing until the release'); rec('add', 'T', 'Send the photo. · Needed before: P06 · Claude can: prepare the size.'); rec('add', 'C', 'proposed by P05 · Split P06.'); rec('set', 'T-001', 'done');
  fs.writeFileSync(note, '### F-NEW · The year is wrong\n\n- Type: defect\n- Area: Content\n- Severity: minor\n- Effort: S\n- Evidence: confirmed\n- Where: footer\n- Recommendation: defer\n- Decision: deferred\n- Decision note: kept for the next round\n- Phase:\n- Status: deferred\n- Origin: P05\n\n**Problem.** It says 2024.\n\n**Impact.** It looks old.\n\n**Fix.** Use the current year.\n');
  const f = rec('add', 'F', note); fs.writeFileSync(note, '### K-NEW · P05 · The timeline\n\n- Where: Work\n- Before: none\n- After: none\n- Look for: One row per role.\n- Decision: pending\n- Note:\n'); const k = rec('add', 'K', note); rec('set', 'K-001', 'Decision', 'approved');
  const end = P(); ok('questions, tasks, changes, findings, and checks are added with the next number', f.code === 0 && k.code === 0 && end.questions[0].id === 'Q-002' && end.questions[0].blocks === 'nothing until the release' && end.tasks.at(-1).id === 'T-003' && end.changes.at(-1).status === 'pending' && F().at(-1).title === 'The year is wrong' && end.checks.at(-1).title === 'The timeline' && end.checks[0].decision === 'approved' && end.tasks[0].done, f.out + k.out + JSON.stringify([end.questions, end.tasks, end.changes]));
  fs.writeFileSync(note, '- What changed:\n  - Half of it.\n- Next: P05\n');
  const part = rec('finish', 'P05', 'blocked', note, '--now', 'P05 waits.', '--waiting', 'Q-002'), again = rec('resume', 'P05', 'Q-002 is answered.');
  ok('a blocked phase waits and can be taken up again', part.code === 0 && again.code === 0 && /P05 · blocked · Blocked\. Waits for: Q-002\./.test(raw('log.md')) && by(P().phases, 'P05').status === 'in progress' && P().fm.status === 'in progress', part.out + again.out);
  const two = rec('set', 'K-001', 'Decision', 'change', 'Note', 'Shorter, please'), odd = rec('set', 'K-001', 'Decision', 'pending', 'Note'), k1 = by(P().checks, 'K-001');
  ok('several fields can be changed in one step', two.code === 0 && odd.code === 2 && k1.decision === 'change' && k1.note === 'Shorter, please', two.out + odd.out);
  rec('tick', 'P05', by(P().phases, 'P05').doneWhen.map((d, i) => i + 1).join(','), 'Met.'); rec('finish', 'P05', 'completed', note, '--now', 'Done.');
  const wasDone = by(P().phases, 'P05').status, reopened = rec('resume', 'P05', 'The verifier failed item 1.');
  ok('a completed phase that fails its check is opened again', wasDone === 'completed' && reopened.code === 0 && by(P().phases, 'P05').status === 'in progress', reopened.out);
  const now = rec('now', 'P05 is repaired.', '--waiting', 'none', '--next', 'P05'), noNow = rec('now', 'x', '--next', 'P99');
  ok('Now can be rewritten in one step', now.code === 0 && noNow.code === 2 && P().now.text === 'P05 is repaired.' && P().now.next === 'P05', now.out);
  ok('the line endings of the files are kept', ['plan.md', 'findings.md', 'log.md'].every(x => !/[^\r]\n/.test(raw(x))));
  ok('nothing that was not touched has changed', (a => { const now = parsePlan(path.join(dir, 'plan.md')), old = parsePlan(path.join(example, 'plan.md')); return a.every(id => JSON.stringify(by(now.phases, id)) === JSON.stringify(by(old.phases, id))) && JSON.stringify(now.facts.concat(now.rules)) === JSON.stringify(old.facts.concat(old.rules)); })(['P01', 'P02', 'P06', 'P07', 'P08']));
  // Without --next, the tool names the first phase that can start now, before one that waits for another phase or for an answer.
  const twin = path.join(repo, 'docs', 'plans', 'next'); fs.cpSync(dir, twin, { recursive: true });
  const twinPlan = path.join(twin, 'plan.md'); fs.writeFileSync(twinPlan, fs.readFileSync(twinPlan, 'utf8').replace(/(### P07 [\s\S]*?- Depends on: )[^\r\n]*/, '$1P03').replace(/(### P06 [\s\S]*?- Depends on: )[^\r\n]*/, '$1P07'));
  run('record.mjs', [twin, 'tick', 'P05', parsePlan(twinPlan).phases.find(p => p.id === 'P05').doneWhen.map((d, i) => i + 1).join(','), 'Met.'], repo);
  const nxt = run('record.mjs', [twin, 'finish', 'P05', 'completed', note, '--now', 'P05 is done.'], repo);
  ok('the next phase is one that can start', parsePlan(twinPlan).now.next === 'P07', nxt.out); fs.rmSync(twin, { recursive: true, force: true });
  // The brief: what one phase needs, and nothing of the finished ones beyond what it stands on.
  const brief = run('brief.mjs', [dir, 'P05']).out, all = run('brief.mjs', [dir]).out, ph = by(P().phases, 'P05'), own = F().filter(x => ph.findings.includes(x.id));
  ok('the brief holds everything about its phase', [ph.goal, ...ph.inScope, ...ph.notIn, ...ph.doneWhen.map(d => d.text), ...own.flatMap(x => [x.title, x.problem, x.fix]), ...P().rules, ...P().facts.map(x => x[1]), ...P().decisions.map(x => x.text)].every(t => brief.includes(t)));
  ok('the brief leaves out the other phases', !brief.includes(by(P().phases, 'P07').goal) && !brief.includes(F().find(x => !ph.findings.includes(x.id) && x.phase !== 'P05').problem));
  const prompt = run('build.mjs', [dir, '--prompt', 'P05'], repo), verify = run('build.mjs', [dir, '--verify', 'P05', 'strong'], repo);
  ok('the prompt of a builder names its phase, its limits, and the closing lines', prompt.code === 0 && ['brief.mjs', 'finish P05', 'cannot ask the owner', 'git revert', 'STATUS: completed, partial, blocked, or handover'].every(t => prompt.out.includes(t)) && !prompt.out.includes('record.mjs docs/plans/x start'), prompt.out.slice(0, 300));
  ok('the prompt of a verifier says when a phase may fail', verify.code === 0 && verify.out.includes('try to break it') && verify.out.includes('SERIOUS') && verify.out.includes('VERDICT') && !run('build.mjs', [dir, '--verify', 'P05', 'light'], repo).out.includes('try to break it') && run('build.mjs', [dir, '--verify', 'P05'], repo).code === 2 && run('build.mjs', [dir, '--prompt', 'P99'], repo).code === 2);
  ok('the short overview names every phase and what waits for the owner', P().phases.every(p => all.includes(`${p.id} · ${p.title}`)) && all.includes('Q-002') && all.includes('T-002') && run('brief.mjs', [dir, 'P99']).code === 2);
  // A long list of a report in its own file is read as part of the report, and a missing file is an error.
  ok('a list in its own file belongs to the report', by(P().phases, 'P02').report.details.length === 5 && by(P().phases, 'P02').report.details[0].startsWith('Home:'));
  fs.rmSync(path.join(dir, 'reports'), { recursive: true }); ok('the checker rejects a report whose list is missing', run('check.mjs', [dir]).code === 1);
  fs.rmSync(repo, { recursive: true, force: true, maxRetries: 3 });
}

if (part === 'rest') {
// 4. An answer from the page is copied once. Later changes in the record must not be undone by it.
const inbox = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-flow-answers-'));
fs.cpSync(example, inbox, { recursive: true });
const page = path.join(inbox, 'page.txt');
const put = (...docs) => fs.writeFileSync(page, docs.map(d => JSON.stringify(d)).join('\n') + '\n');
const first = { id: 'F-001', data: { answer: 'rejected', note: 'no longer needed', updated: '2030-01-01T10:00:00.000Z' }, updatedAt: '2030-01-01T10:00:00Z' };
put(first);
const listed = run('answers.mjs', [inbox, page]);
ok('a new answer is listed', /NEW \(1\)/.test(listed.out) && listed.out.includes('F-001'), listed.out.trim());
ok('listing changes nothing', !fs.existsSync(path.join(inbox, 'answers.json')));
run('answers.mjs', [inbox, page, '--copied']);
ok('a copied answer is not listed again', /^Nothing new/.test(run('answers.mjs', [inbox, page]).out));
put({ ...first, data: { ...first.data, updated: '2030-01-02T10:00:00.000Z' } });
ok('the same answer given again later is new', /NEW \(1\)/.test(run('answers.mjs', [inbox, page]).out));
fs.rmSync(path.join(inbox, 'answers.json'));
fs.appendFileSync(path.join(inbox, 'log.md'), '\n- 2030-01-03 09:00 · owner · decision · F-001 approved again in a session.\n');
ok('an old answer is flagged when the log has a later line', /COMPARE \(1\)/.test(run('answers.mjs', [inbox, page]).out));
// A gate is answered on the page like any item, and an answer the owner emptied again is not overlooked.
put({ id: 'P04', data: { answer: 'approved', note: 'option 2', updated: '2030-01-04T10:00:00.000Z' }, updatedAt: '2030-01-04T10:00:00Z' });
ok('a confirmed gate is listed with what the record holds', /P04 .*approved.*option 2[\s\S]*in the record: pending/.test(run('answers.mjs', [inbox, page]).out), run('answers.mjs', [inbox, page]).out.trim());
const planFile = path.join(inbox, 'plan.md'), reply = t => ({ id: 'Q-001', data: { note: t, updated: '2030-01-05T10:00:00.000Z' }, updatedAt: '2030-01-05T10:00:00Z' });
fs.writeFileSync(planFile, fs.readFileSync(planFile, 'utf8').replace(/(- Q-001 .*· Answer:).*/, '$1 Translate it.'));
put(reply('Translate it.')); run('answers.mjs', [inbox, page, '--copied']);
put(reply(''));
ok('an answer that was taken back is listed', /NEW \(1\)[\s\S]*Q-001 .*empty/.test(run('answers.mjs', [inbox, page]).out), run('answers.mjs', [inbox, page]).out.trim());
fs.rmSync(inbox, { recursive: true, force: true });

// 5. Build the page in a scratch folder, so the test leaves nothing behind in the repository.
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-flow-build-'));
const plan = path.join(work, 'docs', 'plans', 'example');
fs.cpSync(example, plan, { recursive: true });
const built = run('build.mjs', [plan], work);
const outDir = path.join(work, '.phase-flow');
const outPlan = fs.existsSync(outDir) ? path.join(outDir, fs.readdirSync(outDir)[0] || '') : '';
ok('the page builds from the example', built.code === 0 && fs.existsSync(path.join(outPlan, 'index.html')), built.out.trim());
let data = null;
try { data = JSON.parse(fs.readFileSync(path.join(outPlan, 'data.json'), 'utf8')); } catch (e) { /* reported below */ }
ok('the built data is valid JSON with a fingerprint', !!(data && data.meta && data.meta.recordHash));
run('build.mjs', [example], work);
ok('building the example leaves nothing in the skill', !fs.existsSync(path.join(root, 'assets', '.tools')) && fs.existsSync(path.join(work, 'docs', 'plans', '.tools', 'times.mjs')));
const cleaned = run('build.mjs', ['--clean'], work);
ok('the build output is removed by --clean', cleaned.code === 0 && !fs.existsSync(outDir));
fs.rmSync(work, { recursive: true, force: true });

// 6. The version is written in several files. A release where they differ confuses every later session.
const version = (read('SKILL.md').match(/This skill is version ([0-9.]+)/) || [])[1];
// Each rule has one home, so a file that another one names has to exist, and so does a section it names.
const refs = fs.readdirSync(path.join(root, 'references')), rules = ['SKILL.md', ...refs.map(f => 'references/' + f)].map(f => [f, fs.readFileSync(path.join(root, f), 'utf8')]);
const made = ['findings.md', 'plan.md', 'log.md', 'fixes.md', 'SKILL.md', 'CLAUDE.md', 'phase-flow-preferences.md', 'guide.md'], heads = rules.map(([, t]) => t).join('\n');
const lost = rules.flatMap(([f, t]) => [
  ...[...t.matchAll(/`(?:references\/)?([a-z-]+\.md)`/g)].filter(m => !refs.includes(m[1]) && !made.includes(m[1])).map(m => `${f}: ${m[1]}`),
  ...[...t.matchAll(/`([a-z]+\.mjs)/g)].filter(m => !fs.existsSync(path.join(root, 'scripts', m[1]))).map(m => `${f}: ${m[1]}`),
  ...[...t.matchAll(/(?:under|in|see|read|follow|on) "([A-Z][^"]{5,60})"/g)].filter(m => /\.md/.test(t.slice(Math.max(0, m.index - 90), m.index + m[0].length + 60)) && !new RegExp('^#+ .*' + m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'm').test(heads) && !heads.includes('**' + m[1])).map(m => `${f}: "${m[1]}"`)
]);
const real = lost.filter(l => !/"(Repository facts|Decision note|Decisions|Owner messages|Plan changes|Now)"$/.test(l)); // these are parts of the record
ok('every file and section the rules name exists', !real.length, real.join(' · '));
ok('SKILL.md states a version', !!version);
const entries = read('CHANGELOG.md').split('\n').filter(l => /^- [0-9.]+ · /.test(l));
const latest = entries.length ? entries[entries.length - 1].match(/^- ([0-9.]+)/)[1] : '';
ok('the newest CHANGELOG.md entry is version ' + version, latest === version, 'found ' + latest);
for (const f of ['assets/templates/findings.md', 'assets/templates/plan.md', 'assets/example/findings.md', 'assets/example/plan.md']) {
  const v = (read(f).match(/^skill: phase-flow ([0-9.]+)/m) || [])[1];
  ok(f + ' names version ' + version, v === version, 'found ' + v);
}

const guide = (read('docs/guide.md').match(/This guide describes version ([0-9.]*[0-9])/) || [])[1];
ok('docs/guide.md names version ' + version, guide === version, 'found ' + guide);

// 7. The repository is a plugin marketplace too. A plugin.json would turn a copy in ~/.claude/skills into a plugin and
// rename its command, and a file left out of archives would not reach a Claude account.
const market = JSON.parse(read('.claude-plugin/marketplace.json')), entry = market.plugins[0];
ok('the marketplace offers the skill at the root of the repository', market.name === 'phase-flow' && market.owner.name && market.plugins.length === 1 && entry.name === 'phase-flow' && entry.source === './' && entry.strict === false && entry.skills.join() === './');
ok('there is no plugin.json, so the command of an installed skill stays /phase-flow', !fs.existsSync(path.join(root, '.claude-plugin/plugin.json')) && !('version' in entry));
ok('the marketplace file is part of an archive', !/^\.claude-plugin.*export-ignore/m.test(read('.gitattributes')));

}

console.log(problems.length ? `\n${problems.length} failed, ${passed} passed` : `\nAll ${passed} checks passed`);
process.exit(problems.length ? 1 : 0);
