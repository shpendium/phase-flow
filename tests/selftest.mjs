#!/usr/bin/env node
// Self-test for the repository. Run from the repository root: node tests/selftest.mjs
// It confirms six things, so a change cannot break the skill unnoticed:
//   1. the bundled example passes the checker,
//   2. the checker still rejects a broken record, and accepts an approved request,
//   3. text in the record is read in full,
//   4. an answer from the page is copied into the record once,
//   5. the tracker page builds from the example,
//   6. the version is the same everywhere it is written.
// How the page behaves in a browser is tested by tests/pagetest.mjs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseFindings, parsePlan } from '../scripts/lib.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const example = path.join(root, 'assets', 'example');
const problems = [];
let passed = 0;
const ok = (name, condition, detail = '') => {
  if (condition) { passed++; console.log('ok    ' + name); }
  else { problems.push(name); console.log('FAIL  ' + name + (detail ? '\n      ' + detail : '')); }
};
// Run one of the skill's scripts and return its exit code and output.
const run = (script, args, cwd = root) => {
  const r = spawnSync(process.execPath, [path.join(root, 'scripts', script), ...args], { cwd, encoding: 'utf8' });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
};
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

// 1. The example is the reference record. If it fails, the templates and the checker disagree.
const good = run('check.mjs', [example]);
ok('the example passes the checker', good.code === 0, good.out.trim());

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
const requested = run('check.mjs', [asRequest]);
ok('the checker accepts an approved request', requested.code === 0 && parsePlan(path.join(asRequest, 'plan.md')).coverage.some(c => c.id === 'R-901'), requested.out.trim());
fs.rmSync(asRequest, { recursive: true, force: true });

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
const cleaned = run('build.mjs', ['--clean'], work);
ok('the build output is removed by --clean', cleaned.code === 0 && !fs.existsSync(outDir));
fs.rmSync(work, { recursive: true, force: true });

// 6. The version is written in several files. A release where they differ confuses every later session.
const version = (read('SKILL.md').match(/This skill is version ([0-9.]+)/) || [])[1];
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

console.log(problems.length ? `\n${problems.length} failed, ${passed} passed` : `\nAll ${passed} checks passed`);
process.exit(problems.length ? 1 : 0);
