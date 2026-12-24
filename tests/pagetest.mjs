#!/usr/bin/env node
// Browser test of the tracker page. Run from the repository root: node tests/pagetest.mjs
// It builds the page from the example, opens it in headless Chrome or Edge with a stand-in for the page
// database, and acts as the owner would. The owner's answers are the one thing on the page that cannot be
// rebuilt from the record, so this confirms they are never lost and never reported as saved when they are not.
// It needs Chrome or Edge. Set CHROME to the program's path when it is installed somewhere unusual.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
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
const plan = path.join(work, 'docs', 'plans', 'example');
fs.cpSync(path.join(root, 'assets', 'example'), plan, { recursive: true });
spawnSync(process.execPath, [path.join(root, 'scripts', 'build.mjs'), plan], { cwd: work });
const out = path.join(work, '.phase-flow');
const built = path.join(out, fs.readdirSync(out)[0]);
const html = fs.readFileSync(path.join(built, 'index.html'), 'utf8');
const data = fs.readFileSync(path.join(built, 'data.json'), 'utf8').replace(/</g, '\\u003c');

// This function runs inside the page, before the page's own script.
function standIn(refuse) {
  const store = { 'F-007': { note: 'my saved note' }, 'F-008': { note: 'an older note' }, 'Q-001': { note: 'my saved answer' }, 'K-001': { note: 'a check note' } };
  // Items whose stored answer was copied earlier and whose record has changed since.
  const D = window.DATA, key = a => JSON.stringify([a.answer || '', a.note || '', a.done == null ? '' : a.done, a.updated || '']);
  store['F-001'] = { answer: 'approved', updated: '2026-12-01' }; store['K-900'] = { answer: 'change', note: 'make it blue', updated: '2026-12-01' };
  D.findings.find(f => f.id === 'F-001').decision = 'rejected';
  D.checks.push(Object.assign({}, D.checks[0], { id: 'K-900', decision: 'pending', note: '' }));
  D.copied = { 'F-001': key(store['F-001']), 'K-900': key(store['K-900']) };
  D.changes = [{ id: 'C-901', date: '2026-12-02', by: 'proposed by P03', text: 'Split it. See https://example.com/a-b.', status: 'pending' }];
  // One hour of work, a night of waiting for the owner, then half an hour.
  D.log = [['2026-12-01 22:00', 'start'], ['2026-12-01 22:50', 'done'], ['2026-12-01 23:00', 'blocked'], ['2026-12-02 09:00', 'decision'], ['2026-12-02 09:10', 'resumed'], ['2026-12-02 09:40', 'done']].map(l => ({ when: l[0], phase: 'P01', kind: l[1], text: 'x' }));
  const $ = id => document.getElementById(id), seen = {}, wait = ms => new Promise(r => setTimeout(r, ms));
  let tell = () => {};
  const send = () => tell({ metadata: {}, docs: Object.keys(store).map(id => ({ id, data: () => store[id] })) });
  window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve(window.DATA) });
  window.claude = { use: () => Promise.resolve({
    doc: p => ({ set: v => { if (refuse) return Promise.reject(new Error('refused')); store[p.split('/')[1]] = v; setTimeout(send, 5); return Promise.resolve(); } }),
    collection: () => ({ onSnapshot: f => { tell = f; setTimeout(send, 400); } })
  }) };
  const type = (id, text) => { const n = $(id); n.value = text; n.dispatchEvent(new Event('input')); n.dispatchEvent(new Event('blur')); };
  const press = (id, v) => $(id).querySelector('[data-v=' + v + ']').click();
  (async () => {
    await wait(200);
    press('F-008', 'approved'); // before the database has answered
    await wait(500);
    seen.shown = [$('note-F-007').value, $('note-Q-001').value, $('note-K-001').value];
    seen.copied = [$('pill-F-001').textContent, $('K-900').dataset.d, $('note-K-900').value];
    seen.change = [$('pill-C-901').textContent, $('needbox').textContent.includes('1 plan change'), $('c-list').querySelector('a').getAttribute('href')];
    seen.took = [...$('P01').querySelectorAll('.chip')].map(c => c.textContent).find(t => t.startsWith('Took'));
    press('F-007', 'approved'); press('K-001', 'approved'); press('C-901', 'approved');
    type('note-F-010', 'typed now');
    $('msg-new').value = 'a message'; $('msg-new').dispatchEvent(new Event('input')); $('msg-save').click();
    await wait(200);
    seen.mark = $('saved-F-010').textContent; seen.pill = $('pill-F-007').textContent; seen.draft = $('note-F-010').value; seen.box = $('msg-new').value;
    $('k-all').click(); await wait(20);
    seen.asked = store['K-900'].answer;
    document.querySelector('#checks .ask .btn').click(); await wait(100);
    seen.all = store['K-900'].answer;
    const undo = document.querySelector('#toast button'); if (undo) undo.click(); await wait(100);
    seen.undone = [store['K-900'].answer, $('K-900').dataset.d];
    $('f-reco').click(); await wait(20); document.querySelector('#findings .ask .btn').click();
    await wait(200);
    seen.store = store; seen.label = document.querySelector('.chip.kind').offsetHeight;
    const pre = document.createElement('pre'); pre.id = 'SEEN'; pre.textContent = encodeURIComponent(JSON.stringify(seen)); document.body.appendChild(pre);
  })();
}
function visit(refuse) {
  const file = path.join(work, 'page-' + refuse + '.html');
  fs.writeFileSync(file, html.replace('<script>', () => `<script>window.DATA=${data};(${standIn})(${refuse});</script>\n<script>`));
  const r = spawnSync(browser, ['--headless', '--disable-gpu', '--no-sandbox', '--no-first-run', '--user-data-dir=' + path.join(work, 'profile'), '--virtual-time-budget=8000', '--dump-dom', pathToFileURL(file).href], { encoding: 'utf8', maxBuffer: 5e7, timeout: 90000 });
  const m = (r.stdout || '').match(/<pre id="SEEN">([^<]*)<\/pre>/);
  if (!m) { console.log('FAIL  the page ran in the browser\n      ' + ((r.error && r.error.message) || (r.stderr || '').slice(0, 500) || 'no output')); process.exit(1); }
  return JSON.parse(decodeURIComponent(m[1]));
}

const problems = [];
let passed = 0;
const same = (name, got, want) => {
  if (JSON.stringify(got) === JSON.stringify(want)) { passed++; console.log('ok    ' + name); }
  else { problems.push(name); console.log(`FAIL  ${name}\n      found ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`); }
};
const pick = d => d && [d.answer, d.note];

const a = visit(false);
same('saved notes and answers are shown after a reload', a.shown, ['my saved note', 'my saved answer', 'a check note']);
same('choosing a button keeps the saved note', [pick(a.store['F-007']), pick(a.store['K-001'])], [['approved', 'my saved note'], ['approved', 'a check note']]);
same('an answer given before the database connects is saved and keeps the note', pick(a.store['F-008']), ['approved', 'an older note']);
same('a typed note is saved and confirmed', [a.mark, a.store['F-010'].note], ['Note saved.', 'typed now']);
same('accepting every recommendation keeps the owner\'s note', pick(a.store['F-010']), ['approved', 'typed now']);
same('a sent message is stored and the box is emptied', [Object.keys(a.store).filter(k => k.startsWith('M-')).map(k => a.store[k].note), a.box], [['a message'], '']);
same('the phase kind is a small label', a.label < 40, true);

same('an answer already copied does not override a newer record', a.copied, ['rejected', 'pending', '']);
same('an open plan change is shown, counted, and its link works', a.change, ['pending', true, 'https://example.com/a-b']);
same('a plan change can be approved', a.store['C-901'].answer, 'approved');
same('time spent waiting for the owner is not counted as work', a.took, 'Took 1 h 30 min');
same('approving every check asks first', a.asked, 'change');
same('approving every check can be undone', [a.all, a.undone], ['approved', ['pending', 'pending']]);

const b = visit(true);
same('a refused save is reported as not saved', b.mark.startsWith('Note not saved.'), true);
same('a refused decision is not shown as decided', b.pill, 'pending');
same('text that could not be saved stays on the page', [b.draft, b.box], ['typed now', 'a message']);

try { fs.rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch (e) { /* the browser may still hold its profile for a moment */ }
console.log(problems.length ? `\n${problems.length} failed, ${passed} passed` : `\nAll ${passed} checks passed`);
process.exit(problems.length ? 1 : 0);
