// Shared reading of the plan record: findings.md, plan.md, and log.md.
// build.mjs turns the result into the page data; check.mjs validates it.
// No dependencies, so it runs on any machine that has Node 18 or later.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Read a text file with Unix line endings, or null when it does not exist.
export function read(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : null;
}

// Split a file into its front matter (key: value lines between --- markers) and its body.
// HTML comments are dropped: in the templates they hold guidance for sessions, not content.
export function split(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  const fm = {};
  if (m) for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) fm[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const body = (m ? text.slice(m[0].length) : text).replace(/<!--[\s\S]*?-->/g, '');
  return { fm, body };
}

// Cut a body into sections at headings of one level, ignoring headings inside code fences.
export function sections(body, level) {
  const mark = '#'.repeat(level) + ' ';
  const out = [];
  let cur = null, fenced = false;
  for (const line of body.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    if (!fenced && line.startsWith(mark)) { cur = { title: line.slice(mark.length).trim(), lines: [] }; out.push(cur); }
    else if (cur) cur.lines.push(line);
  }
  return out.map(s => ({ title: s.title, text: s.lines.join('\n') }));
}
export const section = (list, title) => (list.find(s => s.title.toLowerCase() === title.toLowerCase()) || { text: '' }).text;

// Read "- Key: value" bullets into an object with lower-case keys.
// A key with no value followed by indented bullets becomes a list (used by the phase report).
// Any other indented line continues the value above it, so a wrapped or multi-line note is never cut short.
export function fields(text) {
  const out = {};
  let key = null;
  for (const line of text.split('\n')) {
    const top = line.match(/^- ([A-Za-z][A-Za-z -]*?):\s*(.*)$/);
    const sub = line.match(/^\s{2,}- (.*)$/);
    if (top) { key = top[1].toLowerCase(); out[key] = top[2].trim(); }
    else if (key && sub && (Array.isArray(out[key]) || !out[key])) { if (!Array.isArray(out[key])) out[key] = []; out[key].push(sub[1].trim()); }
    else if (key && /^\s{2,}\S/.test(line)) {
      if (Array.isArray(out[key])) out[key][out[key].length - 1] += ' ' + line.trim();
      else out[key] = (out[key] + ' ' + line.trim()).trim();
    }
    else if (line.trim()) key = null;
  }
  return out;
}

// Top-level bullets as { text, done }. "done" is set for checkbox items and null otherwise.
// An indented line, or a line straight below a bullet, continues that bullet. "join" is what goes between the
// lines: a space for wrapped text, a line break where the owner's own lines are kept.
export function bullets(text, join = ' ') {
  const out = [];
  let open = false, gap = false;
  for (const line of text.split('\n')) {
    const m = line.match(/^(?:-|\d+\.) (?:\[( |x|X)\] )?(.*)$/);
    if (m) { out.push({ text: m[2].trim(), done: m[1] == null ? null : m[1].toLowerCase() === 'x' }); open = true; }
    else if (!line.trim()) { gap = true; continue; }
    else if (open && (/^\s{2,}/.test(line) || (!gap && !/^(#|\||```)/.test(line)))) out[out.length - 1].text += join + line.trim();
    else open = false;
    gap = false;
  }
  return out;
}

// The first run of plain text in a section: not a bullet, heading, table row, or code.
export function paragraph(text) {
  const keep = [];
  let fenced = false;
  for (const line of text.split('\n')) {
    if (line.startsWith('```')) { fenced = !fenced; continue; }
    if (fenced || /^(-|\d+\.|#|\||\*\*)/.test(line.trim())) { if (keep.length) break; continue; }
    if (line.trim()) keep.push(line.trim()); else if (keep.length) break;
  }
  return keep.join(' ');
}

// "**Label.** text" paragraphs in their written order, as [label, text] pairs. The page shows them as written,
// so findings, ideas, and requests can each carry their own set of paragraphs.
// A paragraph with no label belongs to the label above it. Wrapped lines are joined; list lines keep their breaks.
export function labelledList(text) {
  const out = [];
  const flow = s => s.replace(/[ \t]*\n(?![ \t]*(?:[-*]|\d+\.) )[ \t]*/g, ' ').trim();
  for (const block of text.split(/\n\s*\n/)) {
    const m = block.trim().match(/^\*\*([^*]+?)\.?\*\*\s*([\s\S]*)$/);
    if (m) out.push([m[1], flow(m[2])]);
    else if (out.length && block.trim()) { const last = out[out.length - 1]; last[1] = (last[1] + '\n\n' + flow(block)).trim(); }
  }
  return out;
}

// The same paragraphs as an object keyed by the lower-case label.
export const labelled = text => Object.fromEntries(labelledList(text).map(([label, value]) => [label.toLowerCase(), value]));

// A list field such as "F-001, F-004" or "none" as an array.
export const ids = v => (!v || /^none$/i.test(v) ? [] : v.split(',').map(s => s.trim()).filter(Boolean));
const code = text => { const m = text.match(/```[a-z]*\n([\s\S]*?)```/); return m ? m[1].trim() : ''; };
const parts = s => s.split(' · ').map(p => p.trim());
// Free text may itself contain " · ", so it is read up to the label that follows it, not up to the next separator.
const labelAt = (p, label, from) => { for (let i = p.length - 1; i >= from; i--) if (p[i].startsWith(label + ':')) return i; return -1; };
const joined = (p, from, to) => p.slice(from, to < 0 ? undefined : to).join(' · ');
const valueOf = (p, at, to) => (at < 0 ? '' : joined(p, at, to).replace(/^[^:]*:\s*/, ''));

// A picture field holds a file in the plan folder's pictures/ folder, or nothing.
const picture = v => (!v || /^none$/i.test(v) ? '' : v.replace(/`/g, ''));

// ---------- answers.json ----------
// The answers a session has already copied from the page, as { id: key }. The page works out the same key, so both
// agree on which answers are new. The time is part of the key: the same answer given again later is a new answer.
export const answerKey = a => JSON.stringify([a.answer || '', a.note || '', a.done == null ? '' : a.done, a.updated || '']);
export function readCopied(dir) {
  const raw = read(path.join(dir, 'answers.json'));
  if (raw == null) return {};
  try { return JSON.parse(raw) || {}; } catch (e) { throw new Error('answers.json is not valid JSON: ' + e.message); }
}

// ---------- findings.md ----------
export function parseFindings(file) {
  const raw = read(file);
  if (raw == null) return null;
  const { fm, body } = split(raw);
  const top = sections(body, 2);
  const method = sections(section(top, 'Method'), 3);
  const scope = fields(section(top, 'Scope'));
  const findings = [];
  // Later rounds add "## Round N" sections; findings are read from every section that holds them.
  for (const sec of top) for (const f of sections(sec.text, 3)) {
    const head = f.title.match(/^([FIR]-\d+)\s*·\s*(.*)$/);
    if (!head) continue;
    const k = fields(f.text), p = labelled(f.text);
    findings.push({
      id: head[1], title: head[2], type: k.type || '', area: k.area || '',
      severity: k.severity || '', value: k.value || '', priority: k.priority || '', paras: labelledList(f.text), effort: k.effort || '', evidence: k.evidence || '',
      where: (k.where || '').replace(/`/g, ''), recommendation: k.recommendation || '',
      decision: k.decision || '', decisionNote: k['decision note'] || '', phase: k.phase || '',
      status: k.status || '', origin: k.origin || '', mockup: /^none$/i.test(k['mock-up'] || '') ? '' : (k['mock-up'] || ''),
      problem: p.problem || p.idea || p.request || '', impact: p.impact || p.value || p['must have'] || '', fix: p.fix || p.approach || ''
    });
  }
  return {
    fm, title: (body.match(/^# (.*)$/m) || [])[1] || '',
    scope: { areas: ids(scope.areas), coverage: scope.coverage || '', depth: scope.depth || '', notReviewed: scope['not reviewed'] || '' },
    method: { checked: bullets(section(method, 'Checked')).map(b => b.text), notRun: bullets(section(method, 'Not run')).map(b => b.text) },
    summary: paragraph(section(top, 'Summary')), findings,
    keep: bullets(section(top, 'Keep as is')).map(b => b.text), baseline: bullets(section(top, 'Baseline')).map(b => b.text)
  };
}

// ---------- plan.md ----------
// A long list of a phase's report lives in a file of its own, reports/P03.md, so plan.md stays short. The page shows it all the same.
export const detailsFile = v => { const m = /^`?(reports\/[\w.-]+\.md)`?$/.exec(Array.isArray(v) ? (v.length === 1 ? v[0] : '') : v || ''); return m ? m[1] : ''; };
function details(dir, v) {
  const name = detailsFile(v), raw = name && read(path.join(dir, name));
  if (!name) return Array.isArray(v) ? v : v ? [v] : [];
  return raw == null ? [] : raw.split('\n').map(l => l.replace(/^\s*(?:- |#+ )/, '').trim()).filter(Boolean);
}
export function parsePlan(file) {
  const raw = read(file);
  if (raw == null) return null;
  const { fm, body } = split(raw);
  const top = sections(body, 2);
  const nowText = section(top, 'Now'), nowF = fields(nowText);
  const phases = sections(section(top, 'Phases'), 3).map(ph => {
    const head = ph.title.match(/^(P\d+)\s*·\s*(.*)$/) || [null, ph.title, ''];
    const firstSub = ph.text.search(/^#### /m);
    const k = fields(firstSub < 0 ? ph.text : ph.text.slice(0, firstSub));
    const sub = sections(ph.text, 4);
    const model = (k.model || '').match(/^([a-z0-9[\]]+)\s*(?:\((.*)\))?/i) || [];
    const rep = fields(section(sub, 'Report'));
    const arr = v => (Array.isArray(v) ? v : v ? [v] : []);
    const hasReport = Object.values(rep).some(v => (Array.isArray(v) ? v.length : v));
    return {
      id: head[1], title: head[2], kind: k.kind || '', status: k.status || '',
      model: /^none$/i.test(model[1] || '') ? '' : (model[1] || ''), resolved: model[2] || '', effort: /^none$/i.test(k.effort || '') ? '' : (k.effort || ''),
      depends: ids(k['depends on']), findings: ids(k.findings), baseCommit: k['base commit'] || '',
      started: k.started || '', finished: k.finished || '', commits: ids(k.commits), expected: k.expected || '', undo: k.undo || '',
      goal: paragraph(section(sub, 'Goal')),
      inScope: bullets(section(sub, 'In scope')).map(b => b.text), notIn: bullets(section(sub, 'Not in this phase')).map(b => b.text),
      doneWhen: bullets(section(sub, 'Done when')).map(b => ({ text: b.text, done: !!b.done })),
      prompt: code(section(sub, 'Prompt')),
      report: hasReport ? { changed: arr(rep['what changed']), numbers: arr(rep.numbers), checks: arr(rep.checks), forYou: arr(rep['for you']), details: details(path.dirname(file), rep.details), detailsFile: detailsFile(rep.details), next: arr(rep.next).join(' ') } : null
    };
  });
  const coverageText = section(top, 'Coverage');
  const coverage = coverageText.split('\n').filter(l => /^\|\s*[FIR]-\d+/.test(l)).map(l => {
    const c = l.split('|').slice(1, -1).map(s => s.trim());
    return { id: c[0], title: c[1], phase: c[2], testedIn: c[3], status: c[4] };
  });
  const cf = fields(coverageText.split('\n').filter(l => /^(Deferred|Rejected):/.test(l)).map(l => '- ' + l).join('\n'));
  return {
    fm, title: (body.match(/^# (.*)$/m) || [])[1] || '',
    now: { text: paragraph(nowText), next: nowF.next || '', waiting: /^none$/i.test(nowF['waiting for owner'] || '') ? '' : (nowF['waiting for owner'] || '') },
    facts: Object.entries(fields(section(top, 'Repository facts'))).map(([k, v]) => [k[0].toUpperCase() + k.slice(1), v]),
    rules: bullets(section(top, 'Rules for every phase')).map(b => b.text),
    phases, coverage, deferred: ids(cf.deferred), rejected: ids(cf.rejected),
    decisions: bullets(section(top, 'Decisions')).map(b => { const p = parts(b.text); return { id: p[0], date: p[1] || '', text: p[2] || '', by: p.slice(3).join(' · ') }; }),
    questions: bullets(section(top, 'Questions for the owner')).map(b => {
      const p = parts(b.text), ans = labelAt(p, 'Answer', 2), blk = labelAt(p.slice(0, ans < 0 ? undefined : ans), 'Blocks', 2), rec = labelAt(p, 'Recommendation', 2), after = blk < 0 ? ans : blk;
      return { id: p[0], phase: p[1] || '', text: joined(p, 2, rec < 0 ? after : rec), recommendation: valueOf(p, rec, after), blocks: valueOf(p, blk, ans), answer: valueOf(p, ans, -1) };
    }),
    // Owner checks: visible changes the owner should look at before release, written by the phase that made them.
    checks: sections(section(top, 'Owner checks'), 3).map(c => {
      const h = c.title.match(/^(K-\d+)\s*·\s*(P\d+)\s*·\s*(.*)$/) || [null, c.title, '', ''];
      const k = fields(c.text);
      return { id: h[1], phase: h[2], title: h[3], where: k.where || '', before: k.before || '', after: k.after || '', lookFor: k['look for'] || '', pictures: [picture(k['picture before']), picture(k['picture after'])], decision: k.decision || 'pending', note: k.note || '' };
    }),
    // Free messages the owner wrote on the page, and what a session did with each.
    messages: bullets(section(top, 'Owner messages'), '\n').map(b => { const p = parts(b.text), h = labelAt(p, 'Handled', 2); return { id: p[0], date: p[1] || '', text: joined(p, 2, h), handled: valueOf(p, h, -1) }; }),
    tasks: bullets(section(top, 'Owner tasks')).map(b => { const p = parts(b.text), n = labelAt(p, 'Needed before', 1), c = labelAt(p, 'Claude can', 1); return { id: p[0], text: joined(p, 1, n < 0 ? c : n), before: valueOf(p, n, c), help: valueOf(p, c, -1), done: !!b.done }; }),
    changes: bullets(section(top, 'Plan changes')).map(b => { const p = parts(b.text); return { id: p[0], date: p[1] || '', by: p[2] || '', text: p.length > 4 ? p.slice(3, -1).join(' · ') : p[3] || '', status: p.length > 4 ? p[p.length - 1] : '' }; }),
    handChecks: bullets(section(top, 'By-hand checks after release')).map(b => { const p = parts(b.text); return { id: p[0], text: p.slice(1).join(' · '), done: !!b.done }; })
  };
}

// ---------- log.md ----------
export function parseLog(file) {
  const raw = read(file);
  if (raw == null) return [];
  return bullets(split(raw).body).map(b => { const p = parts(b.text); return { when: p[0], phase: p[1] || '', kind: p[2] || '', text: p.slice(3).join(' · ') }; }).filter(l => /^\d{4}-\d{2}-\d{2}/.test(l.when));
}

// Minutes a phase was worked on, from its own log lines, the same way the page counts them: the time from "blocked"
// or "done" to "resumed" is waiting, and so is a silence of more than two hours.
export function worked(log, id) {
  let state = '', last = 0, held = 0, total = 0;
  for (const l of log.filter(l => l.phase === id && /\d:\d\d$/.test(l.when))) {
    const t = Date.parse(l.when.replace(' ', 'T')), gap = t - last > 2 * 60 * 60 * 1000 ? 0 : Math.max(0, t - last);
    if (l.kind === 'start' || l.kind === 'resumed') { state = 'on'; held = 0; }
    else if (state === 'on') { total += gap; if (/done|blocked/.test(l.kind)) state = l.kind; }
    else if (state === 'done') { held += gap; if (/done|blocked|check/.test(l.kind)) { total += held; held = 0; state = l.kind === 'blocked' ? 'blocked' : 'done'; } }
    else if (state === 'blocked' && l.kind !== 'decision') state = 'on';
    last = t;
  }
  return Math.round(total / 60000);
}

// Read a whole plan folder. plan.md may be absent while the work is still at the review stage.
export function readRecord(dir) {
  return {
    dir, findings: parseFindings(path.join(dir, 'findings.md')), plan: parsePlan(path.join(dir, 'plan.md')), log: parseLog(path.join(dir, 'log.md'))
  };
}

// The plan's own copy of the scripts, in .tools beside the plan folders. The helpers of an automatic run work from it,
// so it has to be there when a phase starts, also where no page can be built or published.
// Run from that copy itself this does nothing, and the skill's own example needs none.
export function copyTools(dir) {
  const here = path.dirname(fileURLToPath(import.meta.url)), assets = path.resolve(here, '..', 'assets'), plans = path.dirname(path.resolve(dir));
  if (!fs.existsSync(path.join(assets, 'page', 'index.html')) || plans === assets) return;
  const to = path.join(plans, '.tools');
  fs.mkdirSync(path.join(to, 'templates'), { recursive: true });
  // The templates go with it, because "record.mjs … form" prints the empty forms from them.
  for (const f of ['plan.md', 'findings.md']) fs.copyFileSync(path.join(assets, 'templates', f), path.join(to, 'templates', f));
  for (const f of ['lib.mjs', 'build.mjs', 'check.mjs', 'answers.mjs', 'times.mjs', 'brief.mjs', 'record.mjs']) fs.copyFileSync(path.join(here, f), path.join(to, f));
  fs.copyFileSync(path.join(assets, 'page', 'index.html'), path.join(to, 'index.html'));
}
