#!/usr/bin/env node
// Browser test of the tracker page. Run from the repository root: node tests/pagetest.mjs
// It builds the page from the example, opens it in headless Chrome or Edge with a stand-in for the page
// database, and acts as the owner would. It confirms two things that cannot be repaired afterwards: the owner's
// answers are never lost and never reported as saved when they are not, and nothing in the record is missing
// from the page. The visits do not depend on each other, so they run at the same time.
// It needs Chrome or Edge. Set CHROME to the program's path when it is installed somewhere unusual.
// To test the page with the data of another plan: node tests/pagetest.mjs <data.json> [more data files]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const onPath = name => (process.env.PATH || '').split(path.delimiter).map(d => path.join(d, name));
const browser = [
  process.env.CHROME,
  ...[process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)
    .flatMap(d => [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')]),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  ...['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].flatMap(onPath)
].find(p => p && fs.existsSync(p));
if (!browser) {
  console.log('SKIPPED: no Chrome or Edge was found, so the tracker page was not tested.');
  process.exit(process.env.CI ? 1 : 0); // on GitHub a browser is expected, so a missing one is a failure
}

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-flow-page-'));
// Build the example, once whole and once as it is at the review stage, before the plan exists.
function build(name, without = []) {
  const plan = path.join(work, 'docs', 'plans', name);
  fs.cpSync(path.join(root, 'assets', 'example'), plan, { recursive: true });
  without.forEach(f => fs.rmSync(path.join(plan, f)));
  spawnSync(process.execPath, [path.join(root, 'scripts', 'build.mjs'), plan], { cwd: work });
  const out = path.join(work, '.phase-flow'), dir = fs.readdirSync(out)[0];
  const data = JSON.parse(fs.readFileSync(path.join(out, dir, 'data.json'), 'utf8'));
  fs.rmSync(out, { recursive: true });
  return data;
}
const example = build('example'), review = build('review', ['plan.md']);
const html = fs.readFileSync(path.join(root, 'assets', 'page', 'index.html'), 'utf8');

/* ---------- Inside the page ---------- */
// Runs before the page's own script: the plan data, the page database, and comments. "mode" is how the database acts.
function standIn(mode, width) {
  const D = window.DATA, key = a => JSON.stringify([a.answer || '', a.note || '', a.done == null ? '' : a.done, a.updated || '']);
  window.errs = []; window.onerror = m => errs.push(String(m));
  window.wait = ms => new Promise(r => setTimeout(r, ms));
  const store = window.store = {}, live = {}, hear = {};
  window.sent = []; window.writes = [];
  const list = o => ({ metadata: {}, docs: Object.keys(o).map(id => ({ id, data: () => o[id] })) });
  window.report = (id, doc) => { live[id] = doc; hear.live(list(live)); };
  if (mode === 'answers') {
    Object.assign(store, { 'F-007': { note: 'my saved note' }, 'F-008': { note: 'an older note' }, 'Q-001': { note: 'my saved answer' }, 'K-001': { note: 'a check note' } });
    // Items whose stored answer was copied earlier and whose record has changed since.
    store['F-001'] = { answer: 'approved', updated: '2026-12-01' }; store['K-900'] = { answer: 'change', note: 'make it blue', updated: '2026-12-01' };
    D.findings.find(f => f.id === 'F-001').decision = 'rejected';
    D.checks.push(Object.assign({}, D.checks[0], { id: 'K-900', decision: 'pending', note: '' }));
    D.copied = { 'F-001': key(store['F-001']), 'K-900': key(store['K-900']) };
    D.changes = [{ id: 'C-901', date: '2026-12-02', by: 'proposed by P03', text: 'Split it. See https://example.com/a-b.', status: 'pending' }];
    // One hour of work, a night of waiting for the owner, then half an hour.
    D.log = [['2026-12-01 22:00', 'start'], ['2026-12-01 22:50', 'done'], ['2026-12-01 23:00', 'blocked'], ['2026-12-02 09:00', 'decision'], ['2026-12-02 09:10', 'resumed'], ['2026-12-02 09:40', 'done']].map(l => ({ when: l[0], phase: 'P01', kind: l[1], text: 'x' }));
  }
  window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve(D) });
  if (mode === 'nodb') return;
  const db = {
    doc: p => ({ set: v => { const id = p.split('/')[1]; writes.push(id); if (mode === 'refuse') return Promise.reject(new Error('refused')); return wait(5).then(() => { store[id] = v; setTimeout(() => hear.owner(list(store)), 5); }); } }),
    collection: name => ({ onSnapshot: f => { hear[name] = f; setTimeout(() => f(list(name === 'owner' ? store : live)), 400); } })
  };
  const comments = { canSendToClaude: () => Promise.resolve('available'), anchorFor: () => Promise.resolve('here'), sendToClaude: m => { sent.push(m.text); return Promise.resolve(); } };
  window.claude = { use: name => Promise.resolve(name === 'db' ? db : name === 'comments' ? comments : null) };
}
const tools = () => {
  window.type = (sel, text, leave = true) => { const e = $(sel); e.focus(); e.value = text; e.dispatchEvent(new Event('input', { bubbles: true })); if (leave) { e.blur(); } };
  window.click = sel => { const b = $(sel); if (!b) throw new Error('not on the page: ' + sel); b.click(); };
  window.go = v => click(`#nav [data-v=${v}]`);
  window.press = (id, v) => click(`#view [data-do=answer][data-id="${id}"][data-v=${v}]`);
};
// The owner answers in every way the page offers.
async function owner() {
  const seen = {}, pressed = (id, v) => $(`#view [data-do=answer][data-id="${id}"][data-v=${v}]`).getAttribute('aria-pressed');
  await wait(200);
  go('findings'); click('[data-do=open][data-id="F-008"]'); press('F-008', 'approved'); // before the database has answered
  await wait(500);
  click('[data-do=open][data-id="F-007"]'); seen.shown = [$('#li-F-007').value];
  click('[data-do=open][data-id="F-001"]'); seen.copied = [decision(phaseless('F-001'))];
  go('foryou'); seen.shown.push($('#li-Q-001').value, $('#li-K-001').value); seen.copied.push(current(IX['K-900']), $('#li-K-900').value);
  seen.change = [current(IX['C-901']), $('.pink.wide').textContent.includes('1 plan change'), $('[data-key="C-901"] a').getAttribute('href')];
  press('K-001', 'approved'); press('C-901', 'approved'); await wait(60);
  seen.pressed = pressed('K-001', 'approved');
  press('T-001', 'done'); await wait(60);
  // A change asked for without a note is not saved, and the note field gets the cursor.
  $('[data-key="K-900"]').open = true; press('K-900', 'change'); await wait(30); seen.bare = [store['K-900'].updated, document.activeElement.id];
  go('findings'); click('[data-do=open][data-id="F-007"]'); press('F-007', 'approved'); await wait(60);
  click('[data-do=open][data-id="R-001"]'); type('#li-R-001', 'typed now'); await wait(60);
  seen.mark = $('[data-key="nt-R-001"] small').textContent; seen.pill = progress(phaseless('F-007'));
  // The cursor stays where it is while other parts of the page change.
  type('#li-R-001', 'typed now', false); $('#li-R-001').setSelectionRange(3, 3); report('P03-2', { text: 'x', at: new Date().toISOString() }); await wait(30);
  seen.cursor = [document.activeElement.id, $('#li-R-001').selectionStart];
  go('foryou'); type('#msg', 'a message'); click('[data-do=message]'); await wait(60); seen.box = $('#msg').value;
  click('[data-do=ask][data-v=checks]'); seen.asked = store['K-900'].answer; click('[data-do=bulk]'); await wait(80); seen.all = store['K-900'].answer;
  click('#say button'); await wait(80); seen.undone = [store['K-900'].answer, current(IX['K-900'])];
  go('findings'); click('[data-do=ask][data-v=reco]'); click('[data-do=bulk]'); await wait(80);
  // Review mode: answer with the keyboard, take it back, and leave.
  go('now'); const before = queue().length; click('[data-do=review]'); const id = 'K-900'; seen.order = S.review.ids[0]; click(`[data-do=jump][data-i="${S.review.ids.indexOf(id)}"]`); const keyDown = k => dispatchEvent(new KeyboardEvent('keydown', { key: k }));
  type('#rv-K-900', 'too small'); await wait(30); keyDown('2'); await wait(60); seen.review = [id, store[id].answer, store[id].note, queue().length - before];
  keyDown('z'); await wait(60); seen.back = [store[id].answer, queue().length - before]; keyDown('Escape'); seen.closed = [!$('#rv'), $('#view').inert];
  click('[data-do=phase][data-id=P01]'); seen.took = [...document.querySelectorAll('#dr dl div')].map(d => d.textContent).find(t => t.startsWith('Time worked')); keyDown('Escape');
  await lookForSession(); go('foryou'); click('[data-do=send]'); await wait(30); seen.sent = sent; seen.store = store;
  return seen;
  function phaseless(fid) { return D.findings.find(f => f.id === fid); }
}
async function refused() {
  await wait(700); go('foryou'); press('K-001', 'approved'); await wait(60);
  const out = [current(IX['K-001']), $('#say').textContent];
  type('#msg', 'a message'); click('[data-do=message]'); await wait(60); out.push($('#msg').value);
  type('#li-K-001', 'typed now'); await wait(60); out.push($('#li-K-001').value, $('[data-key="nt-K-001"] small').textContent);
  return out;
}
async function offline() {
  await wait(200); go('foryou'); press('K-001', 'approved'); await wait(60);
  // Pictures of a check: only files of the plan are shown, and one can be made larger.
  D.checks.find(k => k.id === 'K-003').pictures = ['pictures/K-003-before.png', 'https://example.com/x.png']; draw();
  const box = () => $('[data-key="K-003"] .ba'), shots = [...box().querySelectorAll('img')].map(i => i.getAttribute('src')); click('[data-key="K-003"] .shot');
  window.pictures = [shots, box().classList.contains('one'), $('[data-key="K-003"] .shot').getAttribute('aria-pressed')];
  return [JSON.parse(localStorage.getItem('pf-answers:' + D.meta.plan))['K-001'].answer, texts.some(t => t === 'K-001: approved'), $('.fy aside').textContent.includes('kept in this browser only'), !!$('[data-do=send]:not([disabled])'), pictures];
}
async function progressNow() {
  await wait(600); const p = nextPhase(), i = p.doneWhen.findIndex(d => !d.done), was = metCount(p), id = p.id + '-' + (i + 1);
  report(id, { text: 'old news', at: '2020-01-01T00:00:00Z' }); await wait(20); const old = metCount(p);
  report(id, { text: 'The new checks fail on the base commit.', at: new Date(Date.now() + 1000).toISOString() }); await wait(20);
  const heard = $('.green').textContent.includes('The new checks fail on the base commit.');
  // The update of a long phase is shown, is no finished item, and an old one is not shown.
  report(p.id + '-now', { text: 'An old update.', at: '2020-01-01T00:00:00Z' }); await wait(20); const stale = $('.green').textContent.includes('An old update.');
  report(p.id + '-now', { text: 'Still running. Nothing is needed from you.', at: new Date(Date.now() + 1000).toISOString() }); await wait(20);
  // What each open item holds up, and the request for help.
  const help = () => texts.find(t => t.startsWith('Please help me with T-001')) || '', gate = D.phases.find(x => x.kind === 'gate' && x.status !== 'completed');
  const out = [old - was, metCount(p) - was, heard, stale, /Update, \d\d:\d\d Still running/.test($('.green').textContent)];
  go('foryou'); const row = sel => $(`[data-key="${sel}"]`).textContent;
  out.push([blocks(IX[gate.id]).match(/P\d\d \([^)]+\)/g).map(t => t.slice(0, 3)).join(), /Waits for this P06 \(/.test(row('T-001')), /Claude can guide you/.test(row('T-001')), /Waits for this Nothing until the release/.test(row('Q-001')), help().includes(D.meta.plan) && help().includes(D.meta.folder), !!$('[data-key="K-002"] [data-do=copy]'), !!$('[data-key="K-001"] [data-do=copy]')]);
  return out;
}
// Opens every view, phase, and finding and looks for every piece of the plan.
async function complete() {
  await wait(600);
  const nm = s => String(s).replace(/[\s`]|https:\/\//g, '').toLowerCase(), wide = [], miss = []; let seen = '', looked = 0;
  const take = t => { seen += nm($('#view').textContent + ' ' + $('#name').textContent + ' ' + ($('#dr') ? $('#dr').textContent : '')); if (document.documentElement.scrollWidth > innerWidth) wide.push(t); };
  S.allDone = true;
  for (const v of ['now', 'foryou', 'plan', 'findings', 'history']) { S.view = v; draw(); document.querySelectorAll('details').forEach(d => { d.open = true; }); take(v); }
  for (const t of ['decisions', 'about']) { S.tab = t; draw(); take(t); }
  S.tab = 'log'; S.view = 'now';
  for (const p of D.phases) { S.drawer = p.id; draw(); take(p.id); }
  S.drawer = null; S.view = 'findings';
  for (const f of D.findings) { S.open = f.id; draw(); take(f.id); }
  S.view = 'now';
  for (const how of ['vscode', 'terminal']) { S.how = how; for (const p of D.phases.filter(canRun)) { S.pick = p.id; draw(); take('run ' + p.id); } }
  if (queue().length) { DO.review(); for (const id of S.review.ids) { if (!$('#rv').textContent.includes(id)) miss.push('review ' + id); if ($('#rv main').scrollWidth > innerWidth) wide.push('review ' + id); DO.skip(); } DO.close(); }
  const need = (what, ...texts) => texts.flat().forEach(s => { if (s && !/^none$/i.test(s)) { looked++; if (!seen.includes(nm(s))) miss.push(what + ': ' + String(s).slice(0, 70)); } });
  const m = D.meta; need('meta', m.project, m.title, m.branch, m.folder, m.skill, m.autoCommand, m.autoStart, m.planCommand, D.now.text, D.summary);
  for (const x of D.phases) {
    need(x.id, x.id, x.title, x.goal, x.expected, x.undo, x.baseCommit, x.inScope, x.notIn, x.doneWhen.map(q => q.text), x.commits, x.depends, x.findings);
    if (canRun(x)) { need(x.id + ' run', x.command, x.startLine, x.resolved); if (!window.texts2().includes(x.fullPrompt)) miss.push(x.id + ' full prompt'); }
    if (x.report) { const r = x.report; need(x.id + ' report', r.changed, r.numbers, r.checks, r.forYou, r.details, r.next); }
  }
  for (const x of D.findings) need(x.id, x.title, x.area, x.where, x.evidence, x.origin, x.status, x.decision, x.decisionNote, x.recommendation, x.phase, x.mockup, x.severity, x.value, x.priority, x.paras.flat());
  for (const x of D.checks) need(x.id, x.title, x.where, x.before, x.after, x.lookFor, x.note);
  for (const x of D.tasks) need(x.id, x.text, x.before, x.help);
  for (const x of D.questions) need(x.id, x.text, x.recommendation, x.blocks);
  for (const x of D.changes.concat(D.handChecks)) need(x.id, x.text);
  for (const x of D.messages) need(x.id, x.text, x.handled);
  for (const x of D.decisions) need(x.id, x.text, x.by);
  for (const x of D.log) need('log', x.text, x.when.slice(11));
  need('about', D.facts.flat(), D.scope.areas, D.scope.coverage, D.scope.depth, D.scope.notReviewed, D.method.checked, D.method.notRun, D.keep, D.baseline);
  return { looked, miss: miss.slice(0, 12), wide: [...new Set(wide)].slice(0, 8) };
}

/* ---------- Opening it ---------- */
let made = 0;
function visit(data, mode, act, width) {
  const name = `page-${++made}`, file = path.join(work, name + '.html'), json = JSON.stringify(data).replace(/</g, '\\u003c');
  const run = `(${tools})();window.texts2=()=>texts;addEventListener('load',()=>(${act})().then(r=>r,e=>({failed:String(e&&e.stack||e)})).then(result=>{const out=encodeURIComponent(JSON.stringify({result,errs})),to=window.parent.document,pre=to.createElement('pre');pre.id='SEEN';pre.textContent=out;to.body.appendChild(pre)}))`;
  fs.writeFileSync(file, html.replace('<script>', () => `<script>window.DATA=${json};(${standIn})('${mode}');</script>\n<script>`).replace('</body>', () => `<script>${run}</script></body>`).replace(/<link [^>]*(googleapis|gstatic)[^>]*>/g, ''));
  let open = file;
  // Headless Chrome has a smallest window width, so a phone is a frame of that width.
  if (width) { open = path.join(work, name + '-frame.html'); fs.writeFileSync(open, `<body><iframe src="${name}.html" style="width:${width}px;height:800px;border:0"></iframe></body>`); }
  return new Promise(done => {
    let text = '', err = '';
    const p = spawn(browser, ['--headless', '--disable-gpu', '--no-sandbox', '--no-first-run', '--allow-file-access-from-files', '--window-size=1400,900', '--user-data-dir=' + path.join(work, 'profile-' + name), '--virtual-time-budget=15000', '--dump-dom', pathToFileURL(open).href]);
    const timer = setTimeout(() => p.kill(), 60000);
    p.stdout.on('data', x => { text += x; }); p.stderr.on('data', x => { err += x; });
    p.on('close', () => {
      clearTimeout(timer);
      const m = text.match(/<pre id="SEEN">([^<]*)<\/pre>/), r = m && JSON.parse(decodeURIComponent(m[1]));
      if (!r || r.errs.length || (r.result && r.result.failed)) { problems.push(name); console.log(`FAIL  the page ran in the browser (${act.name})\n      ${r ? r.errs.join('; ') + ' ' + (r.result.failed || '') : err.slice(0, 500) || 'no output'}`); return done(null); }
      done(r.result);
    });
  });
}

const problems = [];
let passed = 0;
const same = (name, got, want) => {
  if (JSON.stringify(got) === JSON.stringify(want)) { passed++; console.log('ok    ' + name); }
  else { problems.push(name); console.log(`FAIL  ${name}\n      found ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`); }
};
const pick = d => d && [d.answer, d.note];
const finish = () => {
  try { fs.rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch (e) { /* the browser may still hold its profile for a moment */ }
  console.log(problems.length ? `\n${problems.length} failed, ${passed} passed` : `\nAll ${passed} checks passed`);
  process.exit(problems.length ? 1 : 0);
};
const checkComplete = (name, r) => { if (!r) return; same(`${name}: everything in the record is on the page (${r.looked} pieces)`, r.miss, []); same(`${name}: nothing scrolls sideways`, r.wide, []); };

const others = process.argv.slice(2);
if (others.length) {
  for (const f of others) { const d = JSON.parse(fs.readFileSync(f, 'utf8')), w = [360, 1280]; (await Promise.all(w.map(x => visit(d, 'plain', complete, x)))).forEach((r, i) => checkComplete(`${path.basename(f)} at ${w[i]} px`, r)); }
  finish();
}

const [a, b, c, d, small, large, early] = await Promise.all([
  visit(example, 'answers', owner), visit(example, 'refuse', refused), visit(example, 'nodb', offline), visit(example, 'plain', progressNow),
  visit(example, 'plain', complete, 360), visit(example, 'plain', complete, 1280), visit(review, 'plain', complete, 360)
]);
if (a) {
  same('saved notes and answers are shown after a reload', a.shown, ['my saved note', 'my saved answer', 'a check note']);
  same('choosing a button keeps the saved note', [pick(a.store['F-007']), pick(a.store['K-001'])], [['approved', 'my saved note'], ['approved', 'a check note']]);
  same('an answer given before the database connects is saved and keeps the note', pick(a.store['F-008']), ['approved', 'an older note']);
  same('a typed note is saved and confirmed', [a.mark, a.store['R-001'].note], ['Saved. The next session copies it into the record.', 'typed now']);
  same('accepting every recommendation keeps the owner\'s note', pick(a.store['R-001']), ['approved', 'typed now']);
  same('a sent message is stored and the box is emptied', [Object.keys(a.store).filter(k => k.startsWith('M-')).map(k => a.store[k].note), a.box], [['a message'], '']);
  same('a task can be ticked', a.store['T-001'].done, true);
  same('the chosen button is marked, and the finding moves on', [a.pressed, a.pill], ['true', 'planned']);
  same('asking for a change needs a note', a.bare, ['2026-12-01', 'li-K-900']);
  same('typing is not disturbed when the page updates', a.cursor, ['li-R-001', 3]);
  same('an answer already copied does not override a newer record', a.copied, ['rejected', 'pending', '']);
  same('an open plan change is shown, counted, and its link works', a.change, ['pending', true, 'https://example.com/a-b']);
  same('a plan change can be approved', a.store['C-901'].answer, 'approved');
  same('time spent waiting for the owner is not counted as work', a.took, 'Time worked1 h 30 min');
  same('approving every check asks first', a.asked, 'change');
  same('approving every check can be undone', [a.all, a.undone], ['approved', ['pending', 'pending']]);
  same('review mode starts with the step that blocks the plan', a.order, 'P04');
  same('review mode answers with the keyboard and keeps the note', a.review, ['K-900', 'change', 'too small', -1]);
  same('review mode takes an answer back', a.back, ['pending', 0]);
  same('leaving review mode gives the page back', a.closed, [true, false]);
  same('Send to Claude names the items and not what was written', [a.sent.length, /K-001/.test(a.sent[0]), /a check note|a message/.test(a.sent[0])], [1, true, false]);
}
if (b) {
  same('a refused decision is not shown as decided', b[0], 'pending');
  same('a refused save is reported as not saved', [b[1].startsWith('Not saved.'), b[4].startsWith('Not saved.')], [true, true]);
  same('text that could not be saved stays on the page', [b[2], b[3]], ['a message', 'typed now']);
}
if (c) same('without a database, answers are kept in the browser and can be copied', c, ['approved', true, true, false, c[4]]);
if (c) same('a check shows its own pictures and nothing from outside', c[4], [['pictures/K-003-before.png'], true, 'true']);
if (d) same('progress reported by a running phase shows at once, and old reports do not count', d.slice(0, 3), [0, 1, true]);
if (d) same('the update of a long phase is shown with its time, and an old one is not', d.slice(3, 5), [false, true]);
if (d) same('an open item says what waits for it and offers help, and an answered one does not', d[5], ['P05,P07,P08', true, true, true, true, false, true]);
checkComplete('at 360 px', small); checkComplete('at 1280 px', large); checkComplete('before the plan exists', early);
finish();
