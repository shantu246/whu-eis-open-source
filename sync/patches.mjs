/**
 * Performance / customization overlays applied AFTER mirroring upstream gh-pages.
 * Every patch is a literal string replacement guarded by a marker so it is idempotent
 * and safely skipped (with a warning) if upstream changes the surrounding code.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const rd = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const wr = (rel, s) => fs.writeFileSync(path.join(ROOT, rel), s, 'utf8');

function patchFile(rel, patches) {
  let s;
  try { s = rd(rel).replace(/\r\n/g, '\n'); } catch { console.warn('[patch] missing file', rel); return; }
  const orig = s;
  for (const p of patches) {
    if (p.marker && s.includes(p.marker)) { console.log('[patch] already applied:', p.name); continue; }
    if (!s.includes(p.find)) { console.warn('[patch] SKIP (pattern not found, upstream changed?):', p.name, 'in', rel); continue; }
    s = s.replace(p.find, () => p.replace);
    console.log('[patch] applied:', p.name);
  }
  if (s !== orig) wr(rel, s);
}

export function applyPatches() {
  let s0 = '';
  try { s0 = rd('app.js').replace(/\r\n/g, '\n'); } catch {}
  let cfg = {};
  try { cfg = JSON.parse(rd('sync/config.json')); } catch {}

  // P7 (server functions): make extra Cloudflare custom hosts (e.g. whueis.dotuli.com) first-class in
  // functions/f & functions/api/file too. Otherwise both functions treat them as Tencent EdgeOne China
  // edge (eo-cn): Range headers get dropped (full 200 instead of 206) and upstream switches to cnb.cool.
  const cfHosts = Array.isArray(cfg.edgeHosts) ? cfg.edgeHosts.filter(Boolean) : [];
  if (cfHosts.length) {
    const extraCf = cfHosts.map(h => `    reqHost === "${h}" ||\n    reqHost.endsWith(".${h}") ||`).join('\n');
    const cfPatch = [{
      name: 'isCloudflareHost includes extra custom hosts',
      marker: '[perf-patch] extra Cloudflare custom hosts',
      find: `    reqHost.endsWith(".pages.dev");`,
      replace: `    reqHost.endsWith(".pages.dev") ||\n    // [perf-patch] extra Cloudflare custom hosts (sync/config.json edgeHosts)\n${extraCf}\n    false;`,
    }];
    patchFile('functions/f/[[path]].js', cfPatch);
    patchFile('functions/api/file.js', cfPatch);
  }

  // P3 (server functions): Cloudflare POP edge cache for Range (206) slices in functions/f.
  // Upstream v76+ only slices/caches Range on Tencent EdgeOne; on Cloudflare Pages range requests bypass
  // the edge cache. We give each range its own cache key, store the 206 body as 200 + x-edge-orig-status
  // and restore 206 on hit, so repeated PDF range bursts are served from the POP in <15ms.
  patchFile('functions/f/[[path]].js', [
    {
      name: 'edge-cache range head',
      marker: '[perf-patch] Allow Cloudflare POP to cache Range',
      find: `  const canCheckEdgeCache =
    isPinnedSha &&
    (request.method === "GET" || request.method === "HEAD") &&
    (!rangeHeader || isChinaEdge) &&
    !url.searchParams.has("probe");
  const canUseEdgeCache =
    isPinnedSha && request.method === "GET" && (!rangeHeader || isChinaEdge) && !url.searchParams.has("probe");
  const edgeCache = typeof caches !== "undefined" && caches ? caches.default : null;
  const cacheKeyUrlStr = \`\${url.origin}/f/\${ref}/\${cleanEncodedPath}\${renderHtml ? "?render=1" : ""}\`;`,
      replace: `  // [perf-patch] Allow Cloudflare POP to cache Range (206) slices too (stored as 200 + x-edge-orig-status)
  const canCheckEdgeCache =
    isPinnedSha &&
    (request.method === "GET" || request.method === "HEAD") &&
    !url.searchParams.has("probe");
  const canUseEdgeCache =
    isPinnedSha && request.method === "GET" && !url.searchParams.has("probe");
  const edgeCache = typeof caches !== "undefined" && caches ? caches.default : null;
  const cacheKeyUrlStr = \`\${url.origin}/f/\${ref}/\${cleanEncodedPath}\${renderHtml ? "?render=1" : ""}\${!isChinaEdge && rangeHeader && request.method === "GET" ? (renderHtml ? "&" : "?") + "range=" + encodeURIComponent(rangeHeader) : ""}\`;`,
    },
    {
      name: 'edge-cache range hit unwrap',
      marker: '[perf-patch] Unwrap cached 206 slice',
      find: `      const hit = await edgeCache.match(cacheKey);
      if (hit) {
        const hitHeaders = new Headers(hit.headers);
        hitHeaders.set("X-EIS-Cache", "HIT");
        hitHeaders.set("X-EIS-Runtime", isChinaEdge ? "eo-cn" : "cf-global");`,
      replace: `      const hit = await edgeCache.match(cacheKey);
      if (hit) {
        const hitHeaders = new Headers(hit.headers);
        hitHeaders.set("X-EIS-Cache", "HIT");
        hitHeaders.set("X-EIS-Runtime", isChinaEdge ? "eo-cn" : "cf-global");
        // [perf-patch] Unwrap cached 206 slice that Cache API stored as 200 + x-edge-orig-status
        if (Number(hitHeaders.get("x-edge-orig-status") || "0") === 206) {
          hitHeaders.delete("x-edge-orig-status");
          return new Response(request.method === "HEAD" ? null : hit.body, { status: 206, headers: hitHeaders });
        }`,
    },
    {
      name: 'edge-cache range store',
      marker: '[perf-patch] Cache API rejects 206',
      find: `  if (
    canUseEdgeCache &&
    !fellBackToMain &&
    edgeCache &&
    cacheKey &&
    response.status === 200 &&
    withinCacheCap &&
    typeof context.waitUntil === "function"
  ) {
    try {
      context.waitUntil(edgeCache.put(cacheKey, response.clone()).catch(() => {}));
    } catch {}
  }`,
      replace: `  if (
    canUseEdgeCache &&
    !fellBackToMain &&
    edgeCache &&
    cacheKey &&
    (response.status === 200 || (!isChinaEdge && response.status === 206)) &&
    withinCacheCap &&
    typeof context.waitUntil === "function"
  ) {
    try {
      // [perf-patch] Cache API rejects 206; store slice body as 200 + x-edge-orig-status and restore on hit
      let cacheable = response.clone();
      if (response.status === 206) {
        const h = new Headers(response.headers);
        h.set("x-edge-orig-status", "206");
        cacheable = new Response(cacheable.body, { status: 200, headers: h });
        // context.waitUntil is unreliable in Pages Functions (put never persists); await the slice store instead
        await edgeCache.put(cacheKey, cacheable).catch(() => {});
      } else {
        context.waitUntil(edgeCache.put(cacheKey, cacheable).catch(() => {}));
      }
    } catch {}
  }`,
    },
  ]);

  if (s0.includes('[perf-patch]')) { console.log('[patch] already applied, skip'); return; }
  let baseVer = '58';
  try { baseVer = (rd('index.html').match(/app\.js\?v=(\d+)/) || [])[1] || baseVer; } catch {}
  const patchRev = Number(cfg.patchRev) || 1;
  const ver = String(Number(baseVer) + patchRev); // upstreamVersion + our patchRev: bumps whenever our patch set changes
  console.log(`[patch] upstream asset version v${baseVer} + patchRev ${patchRev} -> v${ver}`);

  // P1: preload app.js so browser fetches it in parallel with CSS parsing
  patchFile('index.html', [{
    name: 'preload app.js',
    marker: 'rel="preload" as="script"',
    find: `<link rel="stylesheet" href="./styles.css?v=${baseVer}" />`,
    replace: `<link rel="stylesheet" href="./styles.css?v=${baseVer}" />\n  <link rel="preload" as="script" href="./app.js?v=${ver}" />`,
  }]);

  // P2: do not auto-fetch the 543KB catalog.json while idle; load it on real interaction
  const oldStep4 = `  // Step 4: Defer full 511KB catalog.json so mobile bandwidth goes 100% to clicked courses & PDFs first
  setTimeout(() => {
    const vm = document.getElementById("viewerModal");
    if (!vm || vm.classList.contains("hidden")) {
      ensureFullCatalogLoaded();
    }
  }, 3800);`;
  const newStep4 = `  // [perf-patch] Load full catalog.json on demand (search / guide / large / competition), not on idle timer
  (function bindCatalogOnDemand() {
    const si = document.getElementById("globalSearch");
    if (si) {
      const load = () => { if (!FULL_CATALOG_READY) ensureFullCatalogLoaded(); };
      si.addEventListener("focus", load, { once: true });
      si.addEventListener("pointerdown", load, { once: true });
    }
  })();`;
  patchFile('app.js', [{
    name: 'catalog on demand instead of 3800ms timer',
    marker: '[perf-patch] Load full catalog.json on demand',
    find: oldStep4,
    replace: newStep4,
  }]);

  // P4: Service Worker precaches the app shell on install (second visits nearly instant)
  const oldSwInstall = `self.addEventListener("install", () => {
  self.skipWaiting();
});`;
  const newSwInstall = `// [perf-patch] Precache shell so repeat visits are instant even on slow networks
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./styles.css?v=${ver}",
  "./app.js?v=${ver}",
  "./data/contributors.json?v=${ver}",
  "./assets/hero-banner.webp",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      Promise.all(PRECACHE_URLS.map((u) => cache.add(new Request(u, { cache: "reload" })).catch(() => {})))
    ).catch(() => {})
  );
});`;
  patchFile('sw.js', [{
    name: 'SW precache shell on install',
    marker: '[perf-patch] Precache shell',
    find: oldSwInstall,
    replace: newSwInstall,
  }]);

  // P5: bump asset/cache versions (upstream vN -> vN+patchRev) so returning visitors pick up patched app.js / sw.js
  try {
    let idx = rd('index.html').replace(/\r\n/g, '\n').split(`?v=${baseVer}`).join(`?v=${ver}`);
    wr('index.html', idx);
    let sw = rd('sw.js').replace(/\r\n/g, '\n').split(`whu-eis-shell-v${baseVer}`).join(`whu-eis-shell-v${ver}`);
    wr('sw.js', sw);
    let app = rd('app.js').replace(/\r\n/g, '\n').split(`?v=${baseVer}`).join(`?v=${ver}`);
    wr('app.js', app);
    console.log(`[patch] version bump: ?v=${baseVer} -> ?v=${ver}, SHELL_CACHE -> whu-eis-shell-v${ver}`);
  } catch (e) { console.warn('[patch] version bump skipped:', e.message); }

  // P9: inline the stylesheet into index.html to remove the render-blocking CSS round trip
  // (styles.css has no external url() refs; ~12.5KB brotli, so inlining costs almost nothing extra)
  try {
    let idx2 = rd('index.html').replace(/\r\n/g, '\n');
    if (!idx2.includes('[perf-patch] styles.css inlined')) {
      const css = rd('styles.css').replace(/\r\n/g, '\n').replace(/<\/style/gi, '<\\/style');
      const linkRe = /\s*<link rel="stylesheet" href="\.\/styles\.css\?v=\d+" \/>/;
      if (linkRe.test(idx2)) {
        idx2 = idx2.replace(linkRe, '\n  <!-- [perf-patch] styles.css inlined to remove the render-blocking CSS round trip -->\n  <style id="eis-inline-styles">\n' + css + '\n  </style>');
        wr('index.html', idx2);
        console.log('[patch] applied: inline styles.css into index.html (' + css.length + ' chars)');
      } else {
        console.warn('[patch] SKIP inline styles.css: stylesheet link not found');
      }
    } else console.log('[patch] already applied: inline styles.css');
  } catch (e) { console.warn('[patch] inline styles.css failed:', e.message); }

  // P6: make extra custom hosts (e.g. whueis.dotuli.com) first-class edge hosts so /f/ & /api/file stay same-origin
  const hosts = Array.isArray(cfg.edgeHosts) ? cfg.edgeHosts.filter(h => h && h !== 'whueis.phoenixlab.cv') : [];
  if (hosts.length) {
    const findHosts = `const IS_EDGE_HOST =\n  location.hostname === "whueis.phoenixlab.cv" ||`;
    const extra = hosts.map(h => `\n  location.hostname === "${h}" ||\n  location.hostname.endsWith(".${h}") ||`).join('');
    patchFile('app.js', [{
      name: 'IS_EDGE_HOST includes extra custom hosts',
      marker: 'location.hostname === "' + hosts[0] + '"',
      find: findHosts,
      replace: findHosts + extra,
    }]);
  }

  // P8: giscus comments share the upstream repo's Discussions (config.giscus), so comment threads are
  // the same data as upstream instead of an empty fork-local discussion board.
  const giscus = cfg.giscus;
  if (giscus && giscus.repo && giscus.repoId) {
    try {
      const app = rd('app.js').replace(/\r\n/g, '\n');
      const re = /const GISCUS_CONFIG = \{[\s\S]*?\n\};/;
      const repl = `// [perf-patch] giscus -> ${giscus.repo} Discussions (shared with upstream)\nconst GISCUS_CONFIG = {\n  repo: "${giscus.repo}",\n  repoId: "${giscus.repoId}",\n  category: "${giscus.category || 'General'}",\n  categoryId: "${giscus.categoryId}",\n};`;
      if (re.test(app)) {
        const next = app.replace(re, () => repl);
        if (next !== app) { wr('app.js', next); console.log('[patch] applied: giscus config -> ' + giscus.repo); }
        else console.log('[patch] already applied: giscus config');
      } else {
        console.warn('[patch] SKIP giscus: GISCUS_CONFIG block not found in app.js');
      }
    } catch (e) { console.warn('[patch] giscus patch failed:', e.message); }
  }

  // P10: lazy-mount giscus only when the reviews section approaches the viewport, so opening a course
  // no longer blocks on the giscus.app client script/iframe; tapping "jump to review" mounts immediately.
  patchFile('app.js', [{
    name: 'lazy-mount giscus on viewport approach',
    marker: '[perf-patch] lazy-mount giscus',
    find: `  renderCourseContent(course);\n  mountGiscus(course.id);\n}`,
    replace: `  renderCourseContent(course);
  // [perf-patch] lazy-mount giscus when the reviews section approaches the viewport
  (function lazyGiscus(term) {
    window.__eisGiscusTerm = term;
    if (window.__eisGiscusIO) { try { window.__eisGiscusIO.disconnect(); } catch (e) {} window.__eisGiscusIO = null; }
    const sec = document.getElementById("course-reviews");
    if (!sec || typeof IntersectionObserver === "undefined") { mountGiscus(term); return; }
    let done = false;
    const fire = () => {
      if (done) return;
      done = true;
      try { io.disconnect(); } catch (e) {}
      if (window.__eisGiscusIO === io) window.__eisGiscusIO = null;
      if (window.__eisGiscusTerm !== term) return;
      try {
        const pc = document.createElement("link");
        pc.rel = "preconnect"; pc.href = "https://giscus.app"; pc.crossOrigin = "anonymous";
        document.head.appendChild(pc);
      } catch (e) {}
      mountGiscus(term);
    };
    const io = new IntersectionObserver((es) => {
      for (const e of es) { if (e.isIntersecting) { fire(); break; } }
    }, { rootMargin: "600px 0px 0px 0px" });
    window.__eisGiscusIO = io;
    io.observe(sec);
    const btn = document.getElementById("jumpReviewBtn");
    if (btn) btn.addEventListener("click", fire, { once: true });
  })(course.id);
}`,
  }]);
}

// allow running directly: node sync/patches.mjs
if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('sync/patches.mjs')) applyPatches();
