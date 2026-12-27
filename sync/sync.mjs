#!/usr/bin/env node
/**
 * WHU-EIS fork sync (mirror mode).
 *  - main:     sync fork main to upstream main via GitHub Git Data API, while keeping
 *              our own .github/workflows (upstream may add workflow files that GITHUB_TOKEN
 *              is not allowed to touch — we never include them in the new tree).
 *  - gh-pages: mirror upstream gh-pages content (code + data + contributors), rewrite
 *              "rev" pins to our fork main commit, re-apply the 3 rebrand replacements,
 *              then the workflow commits/pushes and triggers the Cloudflare deploy hook.
 *  No catalog generation: we follow upstream's own gh-pages rebuild cadence.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { applyPatches } from './patches.mjs';

const ROOT = process.cwd();
const args = parseArgs(process.argv.slice(2));
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'sync/config.json'), 'utf8'));
const API = 'https://api.github.com';
const KEEP_TOP = new Set(['.git', 'sync']);

function parseArgs(argv) {
  const a = { ci: false, force: false, noState: false };
  for (const k of argv) {
    if (k === '--ci') a.ci = true;
    else if (k === '--force') a.force = true;
    else if (k === '--no-state') a.noState = true;
  }
  return a;
}

let TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
if (!TOKEN) {
  try { TOKEN = execFileSync('gh', ['auth', 'token'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch {}
}

async function api(method, url, body) {
  const headers = {
    'User-Agent': 'whu-eis-sync/2.0',
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    const err = new Error(`${method} ${url} -> ${res.status} ${res.statusText}: ${txt.slice(0, 300)}`);
    err.status = res.status;
    throw err;
  }
  return res.status === 204 ? {} : res.json();
}

function writeBufIfChanged(rel, buf) {
  const p = path.join(ROOT, rel);
  let prev = null;
  try { prev = fs.readFileSync(p); } catch {}
  if (prev && prev.equals(buf)) return false;
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, buf);
  return true;
}

// ---------- main sync (API, keep our workflows) ----------
async function syncMain() {
  const up = cfg.upstream;
  const own = `repos/${cfg.owner}/${cfg.repo}`;
  const upMain = await api('GET', `${API}/repos/${up.owner}/${up.repo}/commits/${up.branch}`);
  const upSha = upMain.sha;
  const upTree = upMain.commit.tree.sha;

  const ref = await api('GET', `${API}/${own}/git/ref/heads/${cfg.branch}`);
  const forkSha = ref.object.sha;
  const forkCommit = await api('GET', `${API}/${own}/git/commits/${forkSha}`);
  const forkTreeSha = forkCommit.tree.sha;

  const forkTree = await api('GET', `${API}/${own}/git/trees/${forkTreeSha}?recursive=1`);
  const wf = forkTree.tree.find(e => e.path === '.github/workflows');
  if (!wf) throw new Error('fork main 上找不到 .github/workflows（workflow 文件丢失？）');

  // new tree = upstream main tree + our .github/workflows subtree
  const newTree = await api('POST', `${API}/${own}/git/trees`, {
    base_tree: upTree,
    tree: [{ path: '.github/workflows', mode: '040000', type: 'tree', sha: wf.sha }],
  });
  if (newTree.sha === forkTreeSha) {
    console.log(`[main] already up-to-date (fork main=${forkSha.slice(0, 7)} == upstream ${upSha.slice(0, 7)})`);
    return { upSha, forkSha };
  }
  const newCommit = await api('POST', `${API}/${own}/git/commits`, {
    message: `chore(sync): mirror upstream main ${upSha.slice(0, 7)} (keep our workflows)`,
    tree: newTree.sha,
    parents: [forkSha],
  });
  await api('PATCH', `${API}/${own}/git/refs/heads/${cfg.branch}`, { sha: newCommit.sha, force: false });
  console.log(`[main] synced upstream ${upSha.slice(0, 7)} -> fork main ${newCommit.sha.slice(0, 7)}`);
  return { upSha, forkSha: newCommit.sha };
}

// ---------- gh-pages mirror ----------
function copyTree(srcDir, dstRel) {
  fs.mkdirSync(path.join(ROOT, dstRel), { recursive: true });
  const keep = new Set();
  for (const e of fs.readdirSync(srcDir, { withFileTypes: true })) {
    keep.add(e.name);
    const s = path.join(srcDir, e.name);
    const r = dstRel ? `${dstRel}/${e.name}` : e.name;
    if (e.isDirectory()) copyTree(s, r);
    else writeBufIfChanged(r, fs.readFileSync(s));
  }
  const dstDir = path.join(ROOT, dstRel);
  for (const e of fs.readdirSync(dstDir, { withFileTypes: true })) {
    if (keep.has(e.name)) continue;
    if (!dstRel && KEEP_TOP.has(e.name)) continue;
    fs.rmSync(path.join(dstDir, e.name), { recursive: true, force: true });
    console.log('[gh-pages] removed', path.join(dstRel, e.name));
  }
}

function mirrorGhPages(up, upGhSha) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'whu-up-gh-'));
  try {
    execFileSync('git', ['clone', '--depth', '1', '--branch', up.siteBranch || 'gh-pages',
      `https://github.com/${up.owner}/${up.repo}.git`, tmp], { stdio: ['ignore', 'pipe', 'pipe'] });
    // copy every top-level entry from upstream except .git (and never clobber our sync/)
    for (const e of fs.readdirSync(tmp, { withFileTypes: true })) {
      if (e.name === '.git' || e.name === 'sync') continue;
      const s = path.join(tmp, e.name);
      if (e.isDirectory()) copyTree(s, e.name);
      else writeBufIfChanged(e.name, fs.readFileSync(s));
    }
    // remove workspace top-level files that upstream no longer has (except .git / sync)
    const upNames = new Set(fs.readdirSync(tmp).filter(n => n !== '.git'));
    for (const e of fs.readdirSync(ROOT, { withFileTypes: true })) {
      if (KEEP_TOP.has(e.name)) continue;
      if (!upNames.has(e.name)) {
        fs.rmSync(path.join(ROOT, e.name), { recursive: true, force: true });
        console.log('[gh-pages] removed', e.name);
      }
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// Rewrite "rev":"<sha>" pins in data + CORE_CATALOG to our fork main commit
function rewriteRev(forkSha7) {
  const re = new RegExp('"rev":"[0-9a-f]{7,40}"', 'g');
  const targets = [];
  const walk = (dir, rel) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (r === '.git' || r === 'sync' || r.startsWith('sync/')) continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { if (r === 'data' || r === 'assets' || r === 'vendor') walk(full, r); continue; }
      if (r === 'app.js' || (r.startsWith('data/') && r.endsWith('.json'))) targets.push(r);
    }
  };
  walk(ROOT, '');
  for (const rel of targets) {
    let s = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    if (!s.includes('"rev":"')) continue;
    const next = s.replace(re, `"rev":"${forkSha7}"`);
    if (next !== s) { fs.writeFileSync(path.join(ROOT, rel), next, 'utf8'); console.log('[rev]', rel, '->', forkSha7); }
  }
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
      let touched = false;
      for (const [k, v] of tokens) {
        if (s.includes(k)) { s = s.split(k).join(v); touched = true; }
      }
      if (touched) {
        const out = Buffer.from(s, 'latin1');
        if (!buf.equals(out)) { fs.writeFileSync(full, out); console.log('[rebrand]', r); }
      }
    }
  };
  walk(ROOT, '');
}

async function main() {
  const up = cfg.upstream;
  const stateFile = path.join(ROOT, 'sync/state.json');
  let state = {};
  try { state = JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch {}

  // 1) main sync (always ensure fork main mirrors upstream main)
  const { upSha, forkSha } = await syncMain();
  const forkSha7 = forkSha.slice(0, 7);

  // 2) upstream gh-pages head
  const upGh = await api('GET', `${API}/repos/${up.owner}/${up.repo}/commits/${up.siteBranch || 'gh-pages'}`);
  const upGhSha = upGh.sha;

  if (args.ci && !args.force && state.upMainSha === upSha && state.upGhSha === upGhSha) {
    console.log(`[sync] up-to-date (upstream main=${upSha.slice(0, 7)} gh-pages=${upGhSha.slice(0, 7)})`);
    return;
  }

  // 3) mirror gh-pages when upstream gh-pages changed (or state missing / forced)
  if (args.force || state.upGhSha !== upGhSha) {
    console.log(`[gh-pages] mirroring upstream ${upGhSha.slice(0, 7)} (was ${state.upGhSha ? state.upGhSha.slice(0, 7) : 'none'})`);
    mirrorGhPages(up, upGhSha);
  } else {
    console.log('[gh-pages] upstream gh-pages unchanged; skip mirror');
  }

  // 4) rev pins -> fork main commit, then rebrand
  rewriteRev(forkSha7);
  rebrandAll();
  // 4b) perf/custom patches applied after every mirror (idempotent)
  applyPatches();

  // 5) state
  if (!args.noState) {
    writeBufIfChanged('sync/state.json', Buffer.from(JSON.stringify({
      upMainSha: upSha,
      upGhSha,
      forkMainSha: forkSha,
      updatedAt: new Date().toISOString(),
    }, null, 2) + '\n', 'utf8'));
  }
  console.log(`[sync] done upstream main=${upSha.slice(0, 7)} gh-pages=${upGhSha.slice(0, 7)} fork main=${forkSha7}`);
}

main().catch(e => { console.error('[sync] FAILED:', e.message); process.exit(1); });
