#!/usr/bin/env node
/**
 * WHU-EIS fork sync engine (runs on gh-pages checkout; invoked by GitHub Actions).
 *
 * 1. Sync fork `main` from upstream (server-side merge-upstream API, no blob download).
 * 2. Rebuild data/catalog.json + data/sem/*.json + data/contributors.json from main's git tree
 *    (GitHub Trees API: paths + sizes only, no file bytes downloaded).
 * 3. Rewrite CORE_CATALOG inside app.js and bump cache-busting versions.
 * 4. Copy upstream gh-pages code files when upstream gh-pages changed (rebranded after copy).
 * 5. Idempotent: if nothing changed it exits without committing.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const args = parseArgs(process.argv.slice(2));
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'sync/config.json'), 'utf8'));
const API = 'https://api.github.com';
const MB = 1048576;
const BUCKET_DIR_TO_SHORT = { '01-课件讲义': '课件', '02-历年真题': '真题', '03-笔记与习题': '笔记', '04-实验与代码': '实验' };
const CODE_EXT = new Set(['c', 'cc', 'cpp', 'cxx', 'h', 'hpp', 'ino', 'ipynb', 'java', 'm', 'md', 'py', 'txt', 'v', 'html', 'htm']);
const IMG_EXT = new Set(['png', 'jpg', 'jpeg', 'bmp', 'gif', 'webp', 'svg']);

function parseArgs(argv) {
  const a = { ci: false, force: false };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--ci') a.ci = true;
    else if (k === '--force') a.force = true;
    else if (k === '--offline') a.offline = true;
    else if (k === '--skip-merge') a.skipMerge = true;
    else if (k === '--skip-upstream-gh') a.skipUpstreamGh = true;
    else if (k === '--no-state') a.noState = true;
    else if (k === '--ref') a.ref = argv[++i];
    else if (k === '--tree-file') a.treeFile = argv[++i];
    else if (k === '--contributors-file') a.contributorsFile = argv[++i];
    else if (k === '--up-gh-sha') a.upGhSha = argv[++i];
  }
  return a;
}

let TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
if (!TOKEN && !args.offline) {
  try { TOKEN = execFileSync('gh', ['auth', 'token'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch {}
}

async function api(method, url, { body, raw = false, accept } = {}) {
  const headers = {
    'User-Agent': 'whu-eis-sync/1.0',
    Accept: accept || (raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json'),
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    const err = new Error(`${method} ${url} -> ${res.status} ${res.statusText}: ${txt.slice(0, 400)}`);
    err.status = res.status;
    throw err;
  }
  return raw ? res.text() : res.json();
}

const changedFiles = [];
function note(rel) { changedFiles.push(rel); }
function writeIfChanged(rel, text) {
  const p = path.join(ROOT, rel);
  let prev = null;
  try { prev = fs.readFileSync(p, 'utf8'); } catch {}
  if (prev === text) return false;
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, text, 'utf8');
  note(rel);
  return true;
}
function writeBufIfChanged(rel, buf) {
  const p = path.join(ROOT, rel);
  let prev = null;
  try { prev = fs.readFileSync(p); } catch {}
  if (prev && prev.equals(buf)) return false;
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, buf);
  note(rel);
  return true;
}

async function mergeUpstream() {
  const up = cfg.upstream;
  try {
    const r = await api('POST', `${API}/repos/${cfg.owner}/${cfg.repo}/merge-upstream`, { body: { branch: cfg.branch } });
    console.log('[merge-upstream]', JSON.stringify(r));
  } catch (e) {
    if (e.status === 409) throw new Error('merge-upstream conflict (409): fork main 与上游 main 有冲突，需要手动处理');
    throw e;
  }
}

async function getRefSha(owner, repo, branch) {
  const r = await api('GET', `${API}/repos/${owner}/${repo}/commits/${encodeURIComponent(branch)}`);
  return r.sha;
}

async function fetchTree(sha) {
  const t = await api('GET', `${API}/repos/${cfg.owner}/${cfg.repo}/git/trees/${sha}?recursive=1`);
  if (t.truncated) throw new Error('git tree truncated (>100k entries or >7MB) — cannot rebuild automatically');
  return t;
}

async function fetchContributors(sha) {
  if (args.contributorsFile) return fs.readFileSync(args.contributorsFile, 'utf8');
  return api('GET', `${API}/repos/${cfg.owner}/${cfg.repo}/contents/contributors.json?ref=${sha}`, { raw: true });
}

function kindOf(name) {
  const i = name.lastIndexOf('.');
  const ex = i >= 0 ? name.slice(i + 1).toLowerCase() : '';
  if (ex === 'pdf') return 'pdf';
  if (ex === 'ppt' || ex === 'pptx' || ex === 'pps') return 'ppt';
  if (ex === 'doc' || ex === 'docx') return 'doc';
  if (ex === 'xls' || ex === 'xlsx') return 'xls';
  if (IMG_EXT.has(ex)) return 'img';
  if (ex === 'zip' || ex === 'rar' || ex === '7z' || ex === 'tar' || ex === 'gz') return 'zip';
  if (CODE_EXT.has(ex)) return 'code';
  return 'other';
}

function mbOf(size) { return Math.round((size / MB) * 100) / 100; }

function fileEntry(basePath, n, b, size, extraKey) {
  const e = { n, b, k: kindOf(n), s: mbOf(size) };
  if (extraKey) e[extraKey.key] = extraKey.value;
  if (e.k === 'pdf' && size >= MB) e.len = size;
  return e;
}

// ---------- README table -> course category fallback ----------
function stripTags(s) { return s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim(); }
function parseReadmeCats(md) {
  const map = new Map();
  if (!md) return map;
  const rows = [...md.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map(m => m[1]);
  let cats = null;
  for (const row of rows) {
    const cells = [...row.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(m => m[1]);
    if (!cells.length) continue;
    if (!cats) {
      if (/学期/.test(stripTags(cells[0]))) {
        cats = cells.slice(1).map(c => stripTags(c).replace(/\s+/g, ''));
      }
      continue;
    }
    for (let ci = 1; ci < cells.length; ci++) {
      const cat = cats[ci - 1];
      if (!cat) continue;
      for (const lm of cells[ci].matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)) {
        const name = stripTags(lm[1]);
        if (name && name !== '—' && name !== '-') map.set(name, cat);
      }
    }
  }
  return map;
}

// ---------- build data from tree ----------
function buildData(tree, oldCatalogOpt, readmeCats) {
  const oldCatalog = oldCatalogOpt || { guide: [], semesters: [] };
  const blobs = tree.tree.filter(e => e.type === 'blob' && typeof e.size === 'number');
  const oldMode = (oldCatalog.branch || '') && (oldCatalog.repo || '');

  // ---- guide (00-培养方案与指南) ----
  const oldGuideOrder = (oldCatalog.guide || []).map(g => g.p);
  const guideMap = new Map();
  for (const b of blobs) {
    if (!b.path.startsWith('00-培养方案与指南/')) continue;
    const segs = b.path.split('/');
    const name = segs[segs.length - 1];
    if (name === 'README.md') continue;
    const g = { n: name, b: /模板/.test(b.path) ? '模板' : '指南', k: kindOf(name), s: mbOf(b.size), p: b.path };
    if (g.k === 'pdf' && b.size >= MB) g.len = b.size;
    guideMap.set(b.path, g);
  }
  const guide = [];
  const usedG = new Set();
  for (const p of oldGuideOrder) if (guideMap.has(p)) { guide.push(guideMap.get(p)); usedG.add(p); }
  for (const p of [...guideMap.keys()].filter(p => !usedG.has(p)).sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'))) guide.push(guideMap.get(p));

  // ---- semesters & courses ----
  const oldSemById = new Map((oldCatalog.semesters || []).map(s => [s.id, s]));
  const oldCourseById = new Map();
  for (const s of (oldCatalog.semesters || [])) for (const c of (s.courses || [])) oldCourseById.set(c.id, c);

  const semCourseDirs = new Map(); // semDir -> Set(courseName)
  for (const b of blobs) {
    const segs = b.path.split('/');
    if (segs.length < 3) continue;
    if (!/^\d{2}-/.test(segs[0])) continue;
    if (segs[0] === '00-培养方案与指南' || segs[0] === '09-学科竞赛') continue;
    const sem = segs[0];
    const course = segs[1];
    if (!semCourseDirs.has(sem)) semCourseDirs.set(sem, new Set());
    semCourseDirs.get(sem).add(course);
  }

  // collect files per course
  const filesByCourse = new Map(); // courseId -> Map(n -> entry)
  for (const b of blobs) {
    const segs = b.path.split('/');
    if (segs.length < 4) continue;
    const sem = segs[0], course = segs[1], bucket = segs[2];
    if (!/^\d{2}-/.test(sem) || sem === '00-培养方案与指南' || sem === '09-学科竞赛') continue;
    if (!(bucket in BUCKET_DIR_TO_SHORT)) continue;
    const restSegs = segs.slice(3);
    const rest = restSegs.join('/');
    if (restSegs.includes('个人贡献')) continue;
    if (restSegs[restSegs.length - 1] === 'README.md') continue;
    const cid = `${sem}/${course}`;
    if (!filesByCourse.has(cid)) filesByCourse.set(cid, new Map());
    filesByCourse.get(cid).set(rest, fileEntry(b.path, rest, BUCKET_DIR_TO_SHORT[bucket], b.size));
  }

  // course order
  const semIds = [];
  for (const s of (oldCatalog.semesters || [])) if (semCourseDirs.has(s.id)) semIds.push(s.id);
  for (const s of [...semCourseDirs.keys()].sort()) if (!semIds.includes(s)) semIds.push(s);

  const semesters = [];
  for (const semId of semIds) {
    const oldSem = oldSemById.get(semId);
    const dirCourses = [...(semCourseDirs.get(semId) || [])];
    // order: old courses first, then new sorted
    const ordered = [];
    const seen = new Set();
    for (const oc of ((oldSem && oldSem.courses) || [])) {
      if (dirCourses.includes(oc.id.split('/').slice(1).join('/'))) { ordered.push(oc.id); seen.add(oc.id); }
    }
    for (const name of dirCourses.sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'))) {
      const id = `${semId}/${name}`;
      if (!seen.has(id)) { ordered.push(id); seen.add(id); }
    }
    const courses = ordered.map(cid => {
      const oldC = oldCourseById.get(cid);
      const name = cid.split('/').slice(1).join('/');
      const fmap = filesByCourse.get(cid) || new Map();
      const files = [];
      const usedN = new Set();
      for (const of of ((oldC && oldC.files) || [])) {
        if (fmap.has(of.n)) { files.push(fmap.get(of.n)); usedN.add(of.n); }
      }
      for (const n of [...fmap.keys()].filter(n => !usedN.has(n)).sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'))) files.push(fmap.get(n));
      let meta;
      if (oldC) {
        meta = { id: cid, name: oldC.name, cat: oldC.cat, cr: oldC.cr };
      } else {
        meta = { id: cid, name, cat: readmeCats.get(name) || '专必', cr: '—' };
      }
      const course = { id: meta.id, name: meta.name, cat: meta.cat, cr: meta.cr, files, large: (oldC && oldC.large) ? oldC.large : [] };
      return course;
    });
    let label, short;
    if (oldSem) { label = oldSem.label; short = oldSem.short; }
    else { short = semId.replace(/^\d{2}-/, ''); label = short; }
    semesters.push({ id: semId, label, short, courses });
  }
  return { guide, semesters, oldMode };
}

function shortRev(sha) { return sha.slice(0, 7); }

function buildOutputs(cfg, data, rev) {
  const repo = `${cfg.owner}/${cfg.repo}`;
  const releaseTag = cfg.releaseTag || 'v1.0-large-files';
  const catalog = {
    repo, branch: cfg.branch, releaseTag,
    guide: data.guide,
    semesters: data.semesters.map(s => ({ id: s.id, label: s.label, short: s.short, courses: s.courses })),
    rev,
    compact: 1,
  };
  const shards = data.semesters.map(s => ({
    file: `data/sem/${s.id.split('-')[0]}.json`,
    json: { id: s.id, rev, courses: s.courses },
  }));
  const core = {
    repo, branch: cfg.branch, releaseTag, rev,
    guide: data.guide,
    semesters: data.semesters.map(s => ({
      id: s.id, label: s.label, short: s.short,
      courses: s.courses.map(c => ({ id: c.id, name: c.name, cat: c.cat, cr: c.cr, fc: c.files.length, lc: c.large.length })),
    })),
  };
  return { catalog, shards, core };
}

// ---------- upstream gh-pages code copy ----------
function copyFileIfChanged(src, dstRel) {
  const buf = fs.readFileSync(src);
  return writeBufIfChanged(dstRel, buf);
}
function copyUpstreamSite(up, upSha) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'whu-up-gh-'));
  try {
    execFileSync('git', ['clone', '--depth', '1', '--branch', up.siteBranch || 'gh-pages',
      `https://github.com/${up.owner}/${up.repo}.git`, tmp], { stdio: ['ignore', 'pipe', 'pipe'] });
    const skipTop = new Set(['.git', '.github', 'data', 'sync']);
    const upEntries = fs.readdirSync(tmp, { withFileTypes: true }).filter(d => !skipTop.has(d.name));
    // copy / overwrite from upstream
    for (const e of upEntries) {
      const src = path.join(tmp, e.name);
      if (e.isDirectory()) copyDirRec(src, e.name);
      else copyFileIfChanged(src, e.name);
    }
    // contributors.json is versioned by upstream's own build; mirror it when upstream gh-pages provides it
    const upContrib = path.join(tmp, 'data', 'contributors.json');
    if (fs.existsSync(upContrib)) copyFileIfChanged(upContrib, 'data/contributors.json');
    // remove workspace entries that no longer exist upstream (except skipTop)
    for (const e of fs.readdirSync(ROOT, { withFileTypes: true })) {
      if (skipTop.has(e.name)) continue;
      if (!upEntries.some(u => u.name === e.name)) {
        fs.rmSync(path.join(ROOT, e.name), { recursive: true, force: true });
        note(e.name + ' (removed)');
      }
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
function copyDirRec(srcDir, relDir) {
  fs.mkdirSync(path.join(ROOT, relDir), { recursive: true });
  const keep = new Set();
  for (const e of fs.readdirSync(srcDir, { withFileTypes: true })) {
    keep.add(e.name);
    const s = path.join(srcDir, e.name);
    const r = path.join(relDir, e.name);
    if (e.isDirectory()) copyDirRec(s, r);
    else copyFileIfChanged(s, r);
  }
  // remove extras inside dir
  const dstDir = path.join(ROOT, relDir);
  for (const e of fs.readdirSync(dstDir, { withFileTypes: true })) {
    if (keep.has(e.name)) continue;
    fs.rmSync(path.join(dstDir, e.name), { recursive: true, force: true });
    note(path.join(relDir, e.name) + ' (removed)');
  }
}

// ---------- CORE_CATALOG ----------
function updateCoreCatalog(core) {
  const p = path.join(ROOT, 'app.js');
  let text; try { text = fs.readFileSync(p, 'utf8'); } catch { return false; }
  const re = /^const CORE_CATALOG = [^\r\n]*;/m;
  if (!re.test(text)) throw new Error('app.js: CORE_CATALOG assignment line not found');
  const json = JSON.stringify(core);
  JSON.parse(json);
  const next = text.replace(re, () => `const CORE_CATALOG = ${json};`);
  return writeIfChanged('app.js', next);
}

// ---------- rebrand ----------
const TEXT_EXT = new Set(['.js', '.mjs', '.json', '.jsonc', '.html', '.htm', '.css', '.md', '.txt', '.svg', '.xml', '.yml', '.yaml', '.webmanifest']);
function rebrandAll() {
  const tokens = Object.entries(cfg.rebrand || {}).filter(([k, v]) => k && v && k !== v);
  if (!tokens.length) return;
  const walk = (dir, rel) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (r === '.git' || r === 'sync' || r.startsWith('.git/') || r.startsWith('sync/')) continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { walk(full, r); continue; }
      const ext = path.extname(e.name).toLowerCase();
      if (!TEXT_EXT.has(ext) && e.name !== '_headers' && e.name !== '.nojekyll') continue;
      const buf = fs.readFileSync(full);
      let s = buf.toString('latin1');
      let changed = false;
      for (const [k, v] of tokens) {
        if (s.includes(k)) { s = s.split(k).join(v); changed = true; }
      }
      if (changed) { fs.writeFileSync(full, Buffer.from(s, 'latin1')); note(r + ' (rebrand)'); }
    }
  };
  walk(ROOT, '');
}

// ---------- version bump ----------
function bumpVersions(state) {
  const rd = rel => { try { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); } catch { return null; } };
  let indexHtml = rd('index.html'), appJs = rd('app.js'), swJs = rd('sw.js');
  if (!indexHtml || !appJs || !swJs) return null;
  const nums = [];
  const collect = (re, txt) => { for (const m of txt.matchAll(re)) nums.push(Number(m[1])); };
  collect(/app\.js\?v=(\d+)/g, indexHtml);
  collect(/styles\.css\?v=(\d+)/g, indexHtml);
  collect(/whu-eis-shell-v(\d+)/g, swJs);
  collect(/data\/contributors\.json\?v=(\d+)/g, appJs);
  collect(/data\/catalog\.json\?v=(\d+)/g, appJs);
  collect(/data\/sem\/[^"'`]*?\.json\?v=(\d+)/g, appJs);
  const base = nums.length ? Math.max(...nums) : 0;
  const newVer = Math.max(base, Number(state.ver) || 0) + 1;

  indexHtml = indexHtml
    .replace(/(styles\.css\?v=)\d+/g, (m, p1) => p1 + newVer)
    .replace(/(app\.js\?v=)\d+/g, (m, p1) => p1 + newVer);
  appJs = appJs
    .replace(/(data\/contributors\.json\?v=)\d+/g, (m, p1) => p1 + newVer)
    .replace(/(data\/catalog\.json\?v=)\d+/g, (m, p1) => p1 + newVer)
    .replace(/(data\/sem\/[^"'`]*?\.json\?v=)\d+/g, (m, p1) => p1 + newVer);
  swJs = swJs.replace(/(whu-eis-shell-v)\d+/g, (m, p1) => p1 + newVer);

  writeIfChanged('index.html', indexHtml);
  writeIfChanged('app.js', appJs);
  writeIfChanged('sw.js', swJs);
  return newVer;
}

// ---------- main ----------
async function main() {
  const up = cfg.upstream;
  if (!args.offline && !args.skipMerge) await mergeUpstream();

  let mainSha = args.ref;
  if (!mainSha) mainSha = await getRefSha(cfg.owner, cfg.repo, cfg.branch);
  let upGhSha = args.upGhSha || null;
  if (!upGhSha && !args.offline && !args.skipUpstreamGh) upGhSha = await getRefSha(up.owner, up.repo, up.siteBranch || 'gh-pages');

  const stateFile = path.join(ROOT, 'sync/state.json');
  let state = {};
  try { state = JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch {}

  if (args.ci && !args.force && state.mainSha === mainSha && (!upGhSha || state.upGhSha === upGhSha)) {
    console.log(`[sync] up-to-date (main=${shortRev(mainSha)} up-gh-pages=${upGhSha ? shortRev(upGhSha) : 'n/a'})`);
    return;
  }

  if (!args.offline && !args.skipUpstreamGh && upGhSha && state.upGhSha !== upGhSha) {
    console.log(`[sync] upstream gh-pages changed: ${state.upGhSha ? shortRev(state.upGhSha) : 'none'} -> ${shortRev(upGhSha)}, copying site code`);
    copyUpstreamSite(up, upGhSha);
  }

  const tree = args.treeFile ? JSON.parse(fs.readFileSync(args.treeFile, 'utf8')) : await fetchTree(mainSha);

  let oldCatalog = null;
  try { oldCatalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/catalog.json'), 'utf8')); } catch {}

  // README categories only needed for brand-new courses
  let readmeCats = new Map();
  {
    const known = new Set();
    for (const s of ((oldCatalog && oldCatalog.semesters) || [])) for (const c of (s.courses || [])) known.add(c.id);
    const hasNewCourse = tree.tree.some(e => {
      if (e.type !== 'blob') return false;
      const segs = e.path.split('/');
      if (segs.length < 3 || !/^\d{2}-/.test(segs[0])) return false;
      if (segs[0] === '00-培养方案与指南' || segs[0] === '09-学科竞赛') return false;
      return !known.has(`${segs[0]}/${segs[1]}`);
    });
    if (hasNewCourse) {
      try {
        const md = await api('GET', `${API}/repos/${cfg.owner}/${cfg.repo}/contents/README.md?ref=${mainSha}`, { raw: true });
        readmeCats = parseReadmeCats(md);
        console.log('[sync] parsed README categories for new courses:', [...new Set(readmeCats.values())].join(','), 'entries:', readmeCats.size);
      } catch (e) { console.warn('[sync] README parse skipped:', e.message); }
    }
  }

  const data = buildData(tree, oldCatalog, readmeCats);
  const rev = shortRev(mainSha);
  const { catalog, shards, core } = buildOutputs(cfg, data, rev);

  writeIfChanged('data/catalog.json', JSON.stringify(catalog));
  for (const s of shards) writeIfChanged(s.file, JSON.stringify(s.json));
  // remove stale shard files for semesters no longer present? keep simple (leave)
  // NOTE: data/contributors.json is NOT regenerated here — it is mirrored from upstream gh-pages
  // (upstream bakes ?v= asset versions into avatar URLs). Live changes still load through /api/file?path=contributors.json.

  updateCoreCatalog(core);
  rebrandAll();

  const siteChanged = changedFiles.some(f => !f.startsWith('sync/'));
  let newVer = state.ver || null;
  if (siteChanged) {
    newVer = bumpVersions(state);
    console.log('[sync] version bumped to', newVer, 'changed files:', changedFiles.length);
  } else {
    console.log('[sync] no site content changes', changedFiles.length ? '(' + changedFiles.join(', ') + ')' : '');
  }

  if (!args.noState) {
    const nextState = {
      mainSha,
      upGhSha: upGhSha || state.upGhSha || null,
      ver: newVer,
      updatedAt: new Date().toISOString(),
    };
    writeIfChanged('sync/state.json', JSON.stringify(nextState, null, 2) + '\n');
  }

  console.log('[sync] done main=' + rev + ' courses=' + data.semesters.reduce((a, s) => a + s.courses.length, 0) +
    ' guide=' + data.guide.length + ' changed=' + changedFiles.length);
  if (changedFiles.length) console.log('[sync] changed:\n  ' + changedFiles.join('\n  '));
}

main().catch(e => { console.error('[sync] FAILED:', e.message); process.exit(1); });
