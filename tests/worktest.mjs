#!/usr/bin/env node
// Test of the record in a real git repository. Run from the repository root: node tests/worktest.mjs
// It takes copies of the example through what happens around the phases: the right branch, a failed check, the release,
// a second round, saving and pushing, a record that lives on one computer only, and the owner's answers.
// Each part has a repository of its own, so several run at the same time: up to four, or two when little memory is free.
// Some parts alone: node tests/worktest.mjs release answers
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseFindings, parsePlan } from '../scripts/lib.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const results = [];
const ok = (name, condition, detail = '') => results.push([name, !!condition, detail]);
const start = (cmd, args, cwd) => new Promise(done => {
  const p = spawn(cmd, args, { cwd }); let out = '';
  p.stdout.on('data', x => { out += x; }); p.stderr.on('data', x => { out += x; });
  p.on('close', code => done({ code, out: out.trim() }));
});
const by = (L, id) => L.find(x => x.id === id);
const REPORT = '- What changed:\n  - Something.\n- Numbers:\n  - 1 check.\n- Checks:\n  - All pass.\n- For you:\n  - Nothing to decide.\n- Details:\n- Next: none\n';

// A repository with the example as its plan, on the plan's branch. "change" edits plan.md before the first commit.
async function repo(change = t => t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-flow-work-')), at = path.join(base, 'site'), dir = path.join(at, 'docs', 'plans', 'x');
  fs.cpSync(path.join(root, 'assets', 'example'), dir, { recursive: true });
  const plan = path.join(dir, 'plan.md'), report = path.join(base, 'report.txt');
  fs.writeFileSync(plan, change(fs.readFileSync(plan, 'utf8').replace(/\r\n/g, '\n').replace(/^branch: .*$/m, 'branch: plan/x').replace(/^base: .*$/m, 'base: main')));
  fs.writeFileSync(path.join(at, '.gitignore'), '.phase-flow/\n'); fs.writeFileSync(path.join(at, 'app.txt'), 'one\n'); fs.writeFileSync(report, REPORT);
  const git = async (...a) => (await start('git', ['-c', 'core.autocrlf=false', ...a], at)).out;
  await git('init', '-q', '-b', 'main'); await git('config', 'user.name', 't'); await git('config', 'user.email', 't@example.com'); await git('config', 'core.autocrlf', 'false');
  await git('add', '.'); await git('commit', '-q', '-m', 'Start'); await git('checkout', '-q', '-b', 'plan/x');
  const tool = (script, ...a) => start(process.execPath, [path.join(root, 'scripts', script), ...a], at);
  return {
    base, at, dir, report, git, tool, rec: (...a) => tool('record.mjs', dir, ...a), P: () => parsePlan(plan), F: () => parseFindings(path.join(dir, 'findings.md')).findings,
    edit: f => fs.writeFileSync(plan, f(fs.readFileSync(plan, 'utf8'))), commit: async (file, text, message) => { fs.writeFileSync(path.join(at, file), text); await git('add', file); await git('commit', '-q', '-m', message); return git('rev-parse', '--short', 'HEAD'); },
    end: () => fs.rmSync(base, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  };
}
// Every phase before "id" is finished, as if the plan had got that far.
const upTo = id => t => t.split(/(?=^### P\d+ ·)/m).map((p, i, all) => {
  if (!i || i >= all.findIndex(x => x.startsWith(`### ${id} ·`))) return p;
  const cut = p.search(/^## /m), own = cut < 0 ? p : p.slice(0, cut), rest = cut < 0 ? '' : p.slice(cut);
  return own.replace(/^- Status: .*/m, '- Status: completed').replace(/^- (Started|Finished):.*/gm, '- $1: 2026-12-18').replace(/- \[ \]/g, '- [x]').replace(/^#### Report\n[\s\S]*$/m, `#### Report\n\n${REPORT}\n`) + rest;
}).join('').replace(/^- Decision: (pending|change)$/gm, '- Decision: approved');

const parts = {
  async starting() {
    const r = await repo(upTo('P06'));
    fs.writeFileSync(path.join(r.at, 'loose.txt'), 'x'); const loose = await r.rec('start', 'P06');
    ok('a phase does not start with uncommitted files', loose.code === 2 && loose.out.includes('loose.txt') && by(r.P().phases, 'P06').status === 'not started', loose.out);
    const early = await r.rec('finish', 'P06', 'partial', r.report, '--now', 'x'); ok('a phase that never started cannot be finished', early.code === 2, early.out);
    await r.git('checkout', '-q', 'main'); const wrong = await r.rec('start', 'P06'); await r.git('checkout', '-q', 'plan/x');
    ok('a phase does not start on the wrong branch', wrong.code === 2 && wrong.out.includes('plan/x'), wrong.out);
    const allowed = await r.rec('start', 'P06', '--allow', 'the owner says they belong here', '--page');
    ok('the owner can allow them, and the log says so', allowed.code === 0 && /the owner says they belong here/.test(fs.readFileSync(path.join(r.dir, 'log.md'), 'utf8')), allowed.out);
    ok('--page builds the page in the same step', fs.existsSync(path.join(r.at, '.phase-flow')) && /Page built/.test(allowed.out), allowed.out);
    const tick = await r.rec('tick', 'P06', '1', 'Met.'); ok('ticking says how long the phase has run', /1 of \d done, \d+ min since it was taken up/.test(tick.out), tick.out);
    r.end();
    const s = await repo(upTo('P06')), begun = await s.rec('start', 'P06'), prompt = await start(process.execPath, [path.join(s.at, 'docs/plans/.tools/build.mjs'), 'docs/plans/x', '--prompt', 'P06'], s.at);
    ok('a helper finds its scripts as soon as the phase has started, without a page', begun.code === 0 && prompt.code === 0 && /running phase P06/.test(prompt.out), prompt.out);
    s.end();
  },
  async failed() {
    const r = await repo(upTo('P06')), mine = r.P().coverage.filter(c => c.phase === 'P06').map(c => c.id);
    await r.rec('start', 'P06'); await r.rec('tick', 'P06', by(r.P().phases, 'P06').doneWhen.map((d, i) => i + 1).join(','), 'Met.');
    const done = await r.rec('finish', 'P06', 'completed', r.report, '--now', 'Done.'), first = mine.map(id => by(r.F(), id).status);
    await r.rec('resume', 'P06', 'The check failed.'); const open = mine.map(id => by(r.F(), id).status);
    const part = await r.rec('finish', 'P06', 'partial', r.report, '--now', 'Set aside.');
    ok('a phase that fails its check no longer counts its findings as fixed', mine.length && first.every(s => s === 'fixed') && open.every(s => s === 'planned') && part.code === 0 && r.P().coverage.filter(c => c.phase === 'P06').every(c => c.status === 'planned'), done.out + part.out + JSON.stringify([first, open]));
    r.end();
  },
  async byItself() {
    const r = await repo(upTo('P06')), plan = () => fs.readFileSync(path.join(r.dir, 'plan.md'), 'utf8'), block = path.join(r.base, 'f.md');
    fs.writeFileSync(block, '### F-NEW · A typo on About\n\n- Type: defect\n- Area: Content and copy\n- Severity: minor\n- Effort: S\n- Evidence: confirmed\n- Where: about.html:9\n- Recommendation: defer\n- Decision: deferred\n- Decision note: kept\n- Phase:\n- Status: deferred\n- Origin: P06\n\n**Problem.** A typo.\n\n**Impact.** It looks careless.\n\n**Fix.** Correct it.\n');
    const added = await r.rec('add', 'F', '@' + block), id = (added.out.match(/F-\d+/) || [''])[0];
    ok('the list of deferred items follows the decisions', added.code === 0 && id && new RegExp('^Deferred: .*' + id, 'm').test(plan()) && /^Deferred: .*I-002/m.test(plan()), added.out);
    const early = await r.rec('place', id, 'P06', 'P07'), placed = await r.rec('place', id, 'P06', 'P07', '--approved', 'yes, do it');
    ok('an approval and its place are one step', early.code === 2 && placed.code === 0 && by(r.F(), id).decision === 'approved' && by(r.P().phases, 'P06').findings.includes(id) && !new RegExp('^Deferred: .*' + id, 'm').test(plan()), early.out + placed.out);
    const shot = path.join(r.base, 'shot.PNG'); fs.writeFileSync(shot, 'x'); const form = k => `### K-NEW · P06 · A colour\n\n- Where: Home\n- Before: none\n- After: none\n- Look for: It reads well.\n- Picture before: none\n- Picture after: ${k}\n- Decision: pending\n- Note:\n`;
    fs.writeFileSync(block, form(shot)); const seen = await r.rec('add', 'K', block), kid = (seen.out.match(/K-\d+/) || [''])[0]; fs.writeFileSync(block, form('nowhere.png')); const lost = await r.rec('add', 'K', block);
    ok('a picture is copied under the number of its check', seen.code === 0 && fs.existsSync(path.join(r.dir, 'pictures', kid + '-after.png')) && lost.code === 2, seen.out + lost.out);
    const hand = await r.rec('add', 'H', 'Open the home page on a phone. Expect the new title.'), hid = (hand.out.match(/H-\d+/) || [''])[0], ticked = await r.rec('set', hid, 'done'), h = r.P().handChecks.find(x => x.id === hid);
    ok('a check by hand is added and ticked by a command', hand.code === 0 && ticked.code === 0 && h && h.done && h.text === 'Open the home page on a phone. Expect the new title.', hand.out + ticked.out);
    ok('"check" changes nothing', /^The check passes/.test((await r.rec('check')).out));
    await r.rec('add', 'Q', 'P06 · Which number? · Recommendation: none · Blocks: P06'); const q = r.P().questions.at(-1).id, said = await r.rec('decide', q, 'The number is 1 · decided by the owner');
    ok('who decided is written once', said.code === 0 && /The number is 1 \(Q-\d+\) · decided by the owner$/m.test(plan()), said.out);
    await r.rec('start', 'P06'); await r.rec('tick', 'P06', by(r.P().phases, 'P06').doneWhen.map((d, i) => i + 1).join(','), 'Met.');
    fs.writeFileSync(r.report, REPORT.replace('Next: none', 'Next: P08')); const end = await r.rec('finish', 'P06', 'completed', r.report, '--now', 'Done.', '--waiting', 'none');
    ok('the log does not say that it waits for nothing', !/Waits for: none/.test(fs.readFileSync(path.join(r.dir, 'log.md'), 'utf8')));
    ok('the report names the same next phase as the plan', end.code === 0 && r.P().now.next === 'P07' && !/^- Next: P08/m.test(plan()), end.out);
    r.end();
  },
  async release() {
    const r = await repo(upTo('P08'));
    const begun = await r.rec('start', 'P08'); await r.rec('save', 'Plan: P08 started');
    await r.git('checkout', '-q', 'main'); const others = [await r.commit('other.txt', 'a', 'Someone else 1'), await r.commit('other.txt', 'b', 'Someone else 2')];
    await r.git('checkout', '-q', 'plan/x'); await r.git('merge', '-q', '--no-ff', 'main', '-m', 'Bring in main'); const mine = await r.commit('app.txt', 'two\n', 'Repair');
    const far = path.join(r.base, 'far.git'); await start('git', ['init', '-q', '--bare', far], r.base); await r.git('remote', 'add', 'origin', far);
    await r.git('checkout', '-q', 'main'); await r.git('merge', '-q', '--no-ff', 'plan/x', '-m', 'Release'); await r.git('push', '-q', 'origin', 'main'); await r.git('checkout', '-q', 'plan/x');
    await r.rec('tick', 'P08', by(r.P().phases, 'P08').doneWhen.map((d, i) => i + 1).join(','), 'Met.');
    await r.rec('set', 'K-001', 'Decision', 'pending'); const early = await r.rec('finish', 'P08', 'completed', r.report, '--now', 'Released.'); await r.rec('set', 'K-001', 'Decision', 'approved');
    ok('a plan is not closed while a check of the owner is open', early.code === 2 && early.out.includes('K-001'), early.out);
    const fin = await r.rec('finish', 'P08', 'completed', r.report, '--now', 'Released.'), commits = by(r.P().phases, 'P08').commits;
    ok('finishing the publish phase closes the plan', begun.code === 0 && fin.code === 0 && r.P().fm.status === 'published' && parseFindings(path.join(r.dir, 'findings.md')).fm.status === 'closed' && r.P().now.next === 'none', begun.out + fin.out);
    const merged = await r.git('rev-parse', '--short', 'main'); ok('the publish phase names the merge of the release', commits.at(-1) === merged && commits.filter(c => c === merged).length === 1 && !/No merge/.test(fin.out), JSON.stringify([commits, merged]) + fin.out);
    ok('the publish phase does not list the commits of others', commits.includes(mine) && !others.some(c => commits.includes(c)), JSON.stringify([commits, others, mine]));
    const kept = await r.rec('save', 'Plan: closed [skip ci]'); await r.git('fetch', '-q'); await r.git('merge', '-q', '--no-ff', 'origin/main', '-m', 'Plan: closed [skip ci]');
    const last = (await r.git('diff', '--name-only', 'origin/main..HEAD')).split('\n'), pushed = await start('git', ['push', '-q', 'origin', 'HEAD:main'], r.at);
    ok('the closing record reaches the base branch alone and without a forced push', kept.code === 0 && last.length && last.every(f => f.startsWith('docs/plans/')) && pushed.code === 0 && (await r.git('log', '-1', '--format=%s', 'origin/main')) === 'Plan: closed [skip ci]', kept.out + last + pushed.out);
    // The clean-up in the order of git.md, on a copy, because the round below goes on with this branch.
    const copy = path.join(r.base, 'copy'), there = async (...a) => start('git', a, copy); await start('git', ['clone', '-q', far, copy], r.base); await r.git('push', '-q', 'origin', `${mine}:refs/heads/plan/x`); await there('fetch', '-q');
    await there('switch', '-q', 'plan/x'); await there('merge', '-q', '--ff-only', 'origin/main'); await there('switch', '-q', 'main'); const refused = await there('branch', '-d', 'plan/x');
    await there('push', '-q', 'origin', '--delete', 'plan/x'); await there('fetch', '-q', '--prune'); const gone = await there('branch', '-d', 'plan/x'); ok('the merged branch is deleted without force, on the remote first', refused.code !== 0 && gone.code === 0, refused.out + gone.out);
    // A second round on the same plan.
    const again = by(r.P().phases, 'P06') && fs.readFileSync(path.join(r.dir, 'plan.md'), 'utf8');
    const p6 = again.match(/^### P06 ·[\s\S]*?(?=^### P07 ·)/m)[0], p8 = again.match(/^### P08 ·[\s\S]*?(?=^## )/m)[0], fresh = p => p.replace(/^- Status: .*/m, '- Status: not started').replace(/^- (Base commit|Started|Finished|Commits):.*/gm, '- $1:').replace(/^#### Report\n[\s\S]*$/m, '#### Report\n\n- What changed:\n- Numbers:\n- Checks:\n- For you:\n- Details:\n- Next:\n\n').replace(/- \[x\]/g, '- [ ]').replace(/^- Findings: .*/m, '- Findings: none');
    r.edit(t => t.replace(p8, () => p8 + fresh(p6).replace(/P06/g, 'P09').replace(/^- Depends on: .*/m, '- Depends on: none') + fresh(p8).replace(/P08/g, 'P10').replace(/^- Depends on: .*/m, '- Depends on: P09')).replace(/^branch: .*/m, 'branch: plan/x-round-2').replace(/^status: .*/m, 'status: planned'));
    const one = await r.tool('check.mjs', r.dir); await r.rec('set', 'plan', 'round', '2'); const two = await r.tool('check.mjs', r.dir);
    ok('a second round has its own publish phase', one.code === 1 && /round 1/.test(one.out) && two.code === 0, one.out + two.out);
    await r.git('checkout', '-q', '-b', 'plan/x-round-2'); await r.rec('save', 'Plan: round 2'); const go = await r.rec('start', 'P09');
    ok('its first phase can start', go.code === 0 && r.P().fm.status === 'in progress', go.out);
    r.end();
  },
  async gateLast() {
    const r = await repo(t => upTo('P08')(t).replace(/(### P04 ·[\s\S]*?- Status: )completed/, '$1waiting for owner').replace(/^- Next: .*/m, '- Next: P04'));
    const g = await r.rec('gate', 'P04', 'Option B'); ok('a plan is ready to publish when the last step was the owner\'s', g.code === 0 && r.P().fm.status === 'ready to publish', g.out); r.end();
  },
  async small() {
    const drop = (t, id) => t.replace(new RegExp(`^### ${id} ·[\\s\\S]*?(?=^### P|^## )`, 'm'), '');
    const r = await repo(t => drop(drop(t, 'P03'), 'P07').replace(/^(- Depends on: .*)$/gm, l => l.replace(/P03|P07/g, 'P06').replace(/^- Depends on: P06$/, '- Depends on: P02')).replace(/^(\| [FIR]-\d+ \|.*\| P\d\d \| )P\d\d( \|)/gm, '$1P08$2').replace(/^- Next: .*/m, '- Next: P06').replace(/(### P08 ·[\s\S]*?- Depends on: ).*/, '$1P05, P06'));
    const four = await r.tool('check.mjs', r.dir); r.edit(t => t.replace(/(### P01 ·[\s\S]*?- Kind: )build/, '$1gate').replace(/^- Next: .*/m, '- Next: P06')); const three = await r.tool('check.mjs', r.dir);
    ok('more than three build phases need a test phase', four.code === 1 && /4 build phases/.test(four.out), four.out); ok('up to three are tested in the publish phase', !/no test phase\. Only/.test(three.out), three.out);
    const block = (t, id) => t.match(new RegExp('^### ' + id + ' ·[\\s\\S]*?(?=^#{2,3} (?!#))', 'm'))[0], s = await repo(); s.edit(t => t.replace(/^### P08 ·/m, () => ['P21', 'P22', 'P23', 'P24'].map(n => block(t, 'P06').replaceAll('P06', n).replace(/^- Findings: .*/m, '- Findings: none').replace(/^- Status: .*/m, '- Status: not started')).join('') + '### P08 ·'));
    const late = await s.tool('check.mjs', s.dir); ok('phases added after the last test phase ask for one more', /4 build phases come after the last test phase P07/.test(late.out), late.out); s.end(); r.end();
  },
  async saving() {
    const r = await repo(upTo('P06')), far = path.join(r.base, 'far.git'); await start('git', ['init', '-q', '--bare', far], r.base); await r.git('remote', 'add', 'origin', far);
    await r.rec('start', 'P06', '--page'); fs.writeFileSync(path.join(r.at, 'app.txt'), 'staged\n'); await r.git('add', 'app.txt');
    const s = await r.rec('save', 'Plan: P06 started', '--trailer', 'Co-Authored-By: A <a@example.com>', '--push'), files = (await r.git('show', '--name-only', '--format=%b', 'HEAD')).split('\n').filter(Boolean);
    ok('saving commits the record and nothing else', s.code === 0 && files[0].startsWith('Co-Authored-By') && files.slice(1).every(f => f.startsWith('docs/plans/')) && (await r.git('status', '--porcelain')) === 'M  app.txt' && s.out.includes('app.txt'), s.out + files);
    ok('saving deletes the built page', !fs.existsSync(path.join(r.at, '.phase-flow')));
    ok('saving pushes the branch of the plan', (await r.git('ls-remote', 'origin', 'refs/heads/plan/x')).startsWith(await r.git('rev-parse', 'HEAD')), s.out);
    await r.git('stash', '-q'); await r.git('checkout', '-q', 'main'); await r.git('merge', '-q', 'plan/x'); await r.rec('log', 'P06', 'check', 'x'); const no = await r.rec('save', 'Plan: x', '--push');
    ok('the base branch is never pushed by it', no.code === 1 && /Not pushed/.test(no.out) && !(await r.git('ls-remote', 'origin', 'refs/heads/main')), no.out);
    await r.git('checkout', '-q', '-b', 'other'); await r.rec('log', 'P06', 'check', 'y'); const off = await r.rec('save', 'Plan: y'); ok('nothing is saved on a foreign branch', off.code === 2, off.out);
    await r.git('checkout', '-q', '.'); await r.git('checkout', '-q', 'plan/x'); r.edit(t => t.replace(/^- Effort: .*/m, '- Effort: enormous')); const bad = await r.rec('save', 'Plan: z'); ok('a record that fails its check is not committed', bad.code === 1 && /Nothing was committed/.test(bad.out), bad.out);
    r.end();
  },
  async localOnly() {
    const r = await repo(), side = path.join(r.base, 'side'); await r.git('worktree', 'add', '-q', side, '-b', 'plan/side', 'main'); await start('git', ['rm', '-rq', '--cached', 'docs'], side); await start('git', ['commit', '-q', '-m', 'No record here'], side);
    fs.writeFileSync(path.join(side, 'docs/plans/.gitignore'), '*\n'); const plan = path.join(side, 'docs/plans/x'), P = path.join(plan, 'plan.md'); fs.writeFileSync(P, fs.readFileSync(P, 'utf8').replace(/^branch: .*/m, 'branch: plan/side'));
    fs.renameSync(plan, path.join(side, 'docs/plans/local')); const dir = path.join(side, 'docs/plans/local'), rec = (...a) => start(process.execPath, [path.join(root, 'scripts/record.mjs'), dir, ...a], side);
    const s = await rec('save', 'Plan: x'), k = await rec('keep', r.at); ok('a record on this computer only is never committed', s.code === 0 && /this computer only/.test(s.out) && !(await start('git', ['ls-files', 'docs'], side)).out, s.out);
    ok('it is copied to the main folder before the separate one goes', k.code === 0 && fs.readFileSync(path.join(r.at, 'docs/plans/local/plan.md'), 'utf8') === fs.readFileSync(path.join(dir, 'plan.md'), 'utf8') && fs.existsSync(path.join(r.at, 'docs/plans/local/pictures')), k.out);
    fs.appendFileSync(path.join(r.at, 'docs/plans/local/log.md'), 'different\n'); const clash = await rec('keep', r.at); ok('it never overwrites a different record', clash.code === 2 && /log\.md/.test(clash.out), clash.out); r.end();
  },
  async answers() {
    const r = await repo(upTo('P05')), file = path.join(r.base, 'answers.txt'), f = r.F(), open = f.filter(x => x.decision === 'pending').map(x => x.id), planned = f.find(x => x.phase === 'P06').id;
    const doc = (id, data, n) => ({ id, data: { ...data, updated: `2030-01-01T10:0${n}:00.000Z` }, updatedAt: `2030-01-01T10:0${n}:00Z` });
    const docs = [doc(open[0], { answer: 'approved', note: '@home "quoted" -- $5\nsecond line' }, 0), doc(open[1], { answer: 'rejected', note: '' }, 1), doc(planned, { answer: 'deferred', note: 'later' }, 2), doc('Q-001', { note: 'Yes, translate it.' }, 3), doc('T-001', { done: true }, 4), doc('M-77', { note: 'Never touch the header.\n- not even the logo' }, 5), doc('K-002', { answer: 'change', note: 'Shorter' }, 6)];
    fs.writeFileSync(file, docs.map(d => JSON.stringify(d)).join('\n')); const a = await r.tool('answers.mjs', r.dir, file, '--apply'), P = r.P(), F = r.F(), m = by(P.messages, 'M-77'), ids = Object.keys(JSON.parse(fs.readFileSync(path.join(r.dir, 'answers.json'), 'utf8')));
    ok('answers are copied in one step', by(F, open[0]).decision === 'approved' && by(F, open[0]).decisionNote.includes('@home "quoted" -- $5 second line') && by(F, open[1]).status === 'rejected' && !by(P.questions, 'Q-001') && P.decisions.at(-1).text.includes('Yes, translate it.') && by(P.tasks, 'T-001').done && by(P.checks, 'K-002').decision === 'change', a.out);
    ok('a message keeps the words of the owner', m && m.text === 'Never touch the header.\n- not even the logo' && m.handled === '', JSON.stringify(m));
    ok('what needs judgment is left to the session', by(F, planned).decision === 'approved' && !ids.includes(planned) && ids.includes(open[0]) && new RegExp(`${planned}[\\s\\S]*NOT copied; it is planned in P06`).test(a.out) && a.out.includes(`place ${open[0]}`) && /K-002[\s\S]*make the change/.test(a.out), a.out);
    const twice = await r.tool('answers.mjs', r.dir, file, '--apply'); ok('an answer is applied once', !/COPIED/.test(twice.out) && twice.out.includes(planned), twice.out);
    const put = await r.rec('place', open[0], 'P06', 'P07'), P2 = r.P(), c = by(P2.coverage, open[0]); ok('an item approved later gets its place everywhere', put.code === 0 && by(r.F(), open[0]).phase === 'P06' && by(P2.phases, 'P06').findings.includes(open[0]) && by(P2.phases, 'P07').findings.includes(open[0]) && c.phase === 'P06' && c.testedIn === 'P07' && P2.changes.at(-1).status === 'approved', put.out);
    const h = await r.rec('set', 'M-77', 'Handled', 'recorded as a rule'), m2 = by(r.P().messages, 'M-77'); ok('a message is marked as handled', h.code === 0 && m2.handled === 'recorded as a rule' && m2.text === m.text, h.out);
    const goal = by(r.P().phases, 'P06').goal, c1 = await r.rec('replace', 'P06', goal, 'A new goal.'), c2 = await r.rec('replace', 'P06', 'not there at all', 'x'); ok('a text can be corrected where it stands', c1.code === 0 && by(r.P().phases, 'P06').goal === 'A new goal.' && c2.code === 2, c1.out + c2.out);
    fs.writeFileSync(file, JSON.stringify(Array.from({ length: 100 }, (_, i) => doc('X-' + i, { note: 'x' }, 1)))); ok('a list that was cut off is noticed', /limit 1000/.test((await r.tool('answers.mjs', r.dir, file)).out)); r.end();
  },
  async forms() {
    const r = await repo(upTo('P05')), all = await Promise.all(['F', 'I', 'R', 'K', 'Q', 'T', 'C', 'report', 'H'].map(k => r.rec('form', k)));
    ok('the forms hold every field of the templates', all.every(x => x.code === 0) && /^### F-NEW ·[\s\S]*- Severity:[\s\S]*\*\*Fix\.\*\*[\s\S]*Severity: critical =/.test(all[0].out) && /Mock-up/.test(all[1].out) && /Simpler alternative/.test(all[2].out) && /^### K-NEW ·[\s\S]*- Picture after:/.test(all[3].out) && /Recommendation:.*Blocks:/.test(all[4].out) && /Needed before:.*Claude can:/.test(all[5].out) && !/## /.test(all[7].out) && /^- What changed:/.test(all[7].out) && /^\{what to open/.test(all[8].out), all.map(x => x.out).join('\n----\n'));
    await r.tool('build.mjs', r.dir); const copy = await start(process.execPath, [path.join(r.at, 'docs/plans/.tools/record.mjs'), r.dir, 'form', 'F'], r.at); ok('the copy of the tools in the project prints them too', copy.code === 0 && copy.out === all[0].out, copy.out);
    const prompt = (await r.tool('build.mjs', r.dir, '--prompt', 'P06')).out; ok('a builder is told to hand over a long phase and to push nothing', /STATUS: handover/.test(prompt) && /Push nothing/.test(prompt) && !/--push/.test(prompt), prompt);
    r.edit(t => t.replace(/^## Decisions$/m, `## Decisions\n\n- D-900 · 2026-12-18 · In P01 ${'the wording of the label stays short and calm '.repeat(5)}end. · decided by the owner\n- D-901 · 2026-12-18 · All pages ${'keep the same calm wording everywhere '.repeat(5)}end. · decided by the owner`));
    const b = (await r.tool('brief.mjs', r.dir, 'P06')).out, test = (await r.tool('brief.mjs', r.dir, 'P07')).out, f = r.F().find(x => x.phase === 'P06');
    ok('the brief shortens decisions about other phases only', /D-900 .*…/.test(b) && /D-901 .*end\./.test(b) && b.includes('those instructions count'), b); ok('a test phase gets its findings in short', test.includes(f.title) && !test.includes(f.impact) && b.includes(f.impact), test); r.end();
  }
};
const wanted = process.argv.slice(2), run = Object.entries(parts).filter(([n]) => !wanted.length || wanted.includes(n));
const lanes = os.freemem() < 2 * 1024 ** 3 ? 2 : 4;
await Promise.all(Array.from({ length: lanes }, async () => { for (let x = run.shift(); x; x = run.shift()) await x[1]().catch(e => ok(`the part "${x[0]}" runs to its end`, false, e.stack)); }));
const bad = results.filter(r => !r[1]);
for (const [n, good, detail] of results) console.log((good ? 'ok    ' : 'FAIL  ') + n + (good ? '' : '\n      ' + String(detail).slice(0, 1500)));
console.log(bad.length ? `\n${bad.length} failed, ${results.length - bad.length} passed` : `\nAll ${results.length} checks passed`);
process.exit(bad.length ? 1 : 0);
