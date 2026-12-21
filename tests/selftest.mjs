#!/usr/bin/env node
// Self-test for the repository. Run from the repository root: node tests/selftest.mjs
// It confirms four things, so a change cannot break the skill unnoticed:
//   1. the bundled example passes the checker,
//   2. the checker still rejects a broken record,
//   3. the tracker page builds from the example,
//   4. the version is the same everywhere it is written.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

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

// 3. Build the page in a scratch folder, so the test leaves nothing behind in the repository.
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

// 4. The version is written in several files. A release where they differ confuses every later session.
const version = (read('SKILL.md').match(/This skill is version ([0-9.]+)/) || [])[1];
ok('SKILL.md states a version', !!version);
const entries = read('CHANGELOG.md').split('\n').filter(l => /^- [0-9.]+ · /.test(l));
const latest = entries.length ? entries[entries.length - 1].match(/^- ([0-9.]+)/)[1] : '';
ok('the newest CHANGELOG.md entry is version ' + version, latest === version, 'found ' + latest);
for (const f of ['assets/templates/findings.md', 'assets/templates/plan.md', 'assets/example/findings.md', 'assets/example/plan.md']) {
  const v = (read(f).match(/^skill: phase-flow ([0-9.]+)/m) || [])[1];
  ok(f + ' names version ' + version, v === version, 'found ' + v);
}

console.log(problems.length ? `\n${problems.length} failed, ${passed} passed` : `\nAll ${passed} checks passed`);
process.exit(problems.length ? 1 : 0);
