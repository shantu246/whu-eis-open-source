// Unified Edge Function: /f/<ref>/<repo-path>
// Auto-adapts to BOTH Tencent EdgeOne Pages (China Mainland) AND Cloudflare Pages (Global):
// - On Tencent EdgeOne China Mainland (!request.cf):
//   1. EdgeOne Independent POP Cache (`caches.default` + `eo: { cacheKey }`) for ~15-50ms cache hits!
//   2. Primary upstream: Tencent Cloud China Mainland CNB (`cnb.cool`, same-cloud domestic backbone, ~40-150ms!)
//   3. Seamless fallback: CNB main -> fastly.jsdelivr.net -> raw.githubusercontent.com
//   4. Honest `Accept-Ranges` header so PDF.js streams Tencent China CDN cleanly in one blazing pass
// - On Cloudflare Pages (request.cf):
//   1. Cloudflare POP Edge Cache (`caches.default`) for <15ms hits
//   2. Primary upstream: raw.githubusercontent.com (~10ms from CF) with full HTTP 206 Range streaming
//   3. Seamless fallback: cdn.jsdelivr.net -> main -> cnb.cool
// - Supports `?render=1` for `.html`/`.htm` interactive study notes (sandboxed CSP fullscreen view)

const OWNER = "shantu246";
const REPO = "whu-eis-open-source";
const CNB_OWNER = "whu-eis";

const MIME_BY_EXT = {
  ".pdf": "application/pdf",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".zip": "application/zip",
  ".rar": "application/vnd.rar",
  ".7z": "application/x-7z-compressed",
  ".mp4": "video/mp4",
  ".epub": "application/epub+zip",
  ".md": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".c": "text/plain; charset=utf-8",
  ".cpp": "text/plain; charset=utf-8",
  ".h": "text/plain; charset=utf-8",
  ".py": "text/plain; charset=utf-8",
  ".ipynb": "application/json; charset=utf-8",
  ".m": "text/plain; charset=utf-8",
  ".v": "text/plain; charset=utf-8",
  ".ino": "text/plain; charset=utf-8",
  ".html": "text/plain; charset=utf-8",
  ".htm": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Range, Content-Type",
    "Access-Control-Expose-Headers":
      "Content-Length, Content-Range, Accept-Ranges, Content-Disposition, Content-Type, X-EIS-Origin, X-EIS-Cache, X-EIS-Runtime, X-EIS-Range",
  };
}

function parseSingleRange(rangeHeader, total) {
  if (!rangeHeader || !total || total <= 0) return null;
  const m = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!m) return null;
  let start;
  let end;
  if (m[1] === "" && m[2] === "") return null;
  if (m[1] === "") {
    const suffix = Number(m[2]);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    start = Math.max(0, total - suffix);
    end = total - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? total - 1 : Math.min(total - 1, Number(m[2]));
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start > end || start >= total) {
    return null;
  }
  return { start, end };
}

function getExt(name) {
  const idx = name.lastIndexOf(".");
  return idx >= 0 ? name.slice(idx).toLowerCase() : "";
}

function sanitizeAsciiFallback(name) {
  const ext = getExt(name).replace(/[^a-z0-9.]/gi, "");
  const ascii = name
    .replace(/\.[^.]+$/, "")
    .replace(/[^A-Za-z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48);
  return (ascii || "whu-eis-file") + (ext || "");
}

const SANDBOX_STORAGE_SHIM = `<script>(function(){try{window.localStorage.getItem('__eis_t')}catch(e){function mk(){var m=Object.create(null);return{getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},setItem:function(k,v){m[String(k)]=String(v)},removeItem:function(k){delete m[String(k)]},clear:function(){m=Object.create(null)},key:function(i){return Object.keys(m)[i]||null},get length(){return Object.keys(m).length}}}try{Object.defineProperty(window,'localStorage',{value:mk(),configurable:true})}catch(_){}try{Object.defineProperty(window,'sessionStorage',{value:mk(),configurable:true})}catch(_){}}})();</script>`;

function injectSandboxStorageShim(html) {
  const m = /<head\b[^>]*>/i.exec(html);
  if (m) {
    const pos = m.index + m[0].length;
    return html.slice(0, pos) + SANDBOX_STORAGE_SHIM + html.slice(pos);
  }
  return SANDBOX_STORAGE_SHIM + html;
}

async function tryFetchTimed(url, opts, timeoutMs = 10000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal });
    clearTimeout(timer);
    if (res && (res.ok || res.status === 206)) return res;
    return null;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

// Strict 0ms out-of-band EdgeOne audit hook (runs strictly inside context.waitUntil AFTER response return;
// reads endpoint & secret exclusively from runtime env vars so zero monitor URLs or secrets exist in public code!)
function scheduleAuditLog(context, request, isChinaEdge, info) {
  try {
    if (!isChinaEdge || !context || typeof context.waitUntil !== "function") return;
    const env = context.env || {};
    const auditUrl = env.AUDIT_URL || env.AUDIT_INGEST_URL || "";
    const auditToken = env.AUDIT_TOKEN || env.AUDIT_INGEST_TOKEN || "";
    if (!auditUrl || !auditToken) return;
    if ((request.method || "GET").toUpperCase() !== "GET") return;

    const range = request.headers.get("Range") || "";
    if (range && !/^bytes=0-/i.test(range.trim())) return;

    const eo = (request && request.eo) || (context && context.eo) || {};
    const geo = eo.geo || {};
    const xff = request.headers.get("x-forwarded-for") || "";
    const clientIp = (
      request.headers.get("eo-connecting-ip") ||
      (xff ? xff.split(",")[0].trim() : "") ||
      request.headers.get("x-real-ip") ||
      eo.clientIp ||
      ""
    ).trim();
    if (!clientIp) return;

    const payload = JSON.stringify({
      host: info.host || "",
      method: "GET",
      ip: clientIp,
      path: info.path || "/",
      query: info.query || "",
      status: Number(info.status || 200),
      bytes: Number(info.bytes || 0),
      ua: (request.headers.get("user-agent") || "").slice(0, 300),
      referer: (request.headers.get("referer") || "").slice(0, 300),
      country: String(geo.countryCodeAlpha2 || geo.countryCode || "").toUpperCase().slice(0, 16),
      region: String(geo.regionName || geo.regionCode || geo.cityName || "").slice(0, 24),
      asn: String(geo.asn || "").slice(0, 32),
      cache_status: String(info.cacheStatus || "").slice(0, 24),
      ts: Math.floor(Date.now() / 1000),
    });

    context.waitUntil(
      (async () => {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 2500);
        try {
          await fetch(auditUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Ingest-Secret": auditToken,
            },
            body: payload,
            signal: ctrl.signal,
          });
        } catch {} finally {
          clearTimeout(timer);
        }
      })()
    );
  } catch {}
}

export async function onRequest(context) {
  const { request } = context;

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", { status: 405, headers: corsHeaders() });
  }

  const url = new URL(request.url);
  const rawTail = url.pathname.startsWith("/f/") ? url.pathname.slice(3) : "";
  const firstSlash = rawTail.indexOf("/");
  if (firstSlash <= 0) {
    return new Response("Invalid path", { status: 400, headers: corsHeaders() });
  }

  const rawRef = rawTail.slice(0, firstSlash);
  const encodedRest = rawTail.slice(firstSlash + 1);
  if (!encodedRest) {
    return new Response("Invalid path", { status: 400, headers: corsHeaders() });
  }

  const isPinnedSha = /^[0-9a-f]{7,40}$/i.test(rawRef);
  const ref = isPinnedSha ? rawRef : "main";

  let decodedRest = "";
  try {
    decodedRest = decodeURIComponent(encodedRest);
  } catch {
    return new Response("Malformed path encoding", { status: 400, headers: corsHeaders() });
  }
  if (decodedRest.includes("..") || decodedRest.startsWith("/") || decodedRest.includes("\\")) {
    return new Response("Invalid path", { status: 400, headers: corsHeaders() });
  }

  const cleanEncodedPath = decodedRest.split("/").map(encodeURIComponent).join("/");
  const fileName = decodedRest.split("/").pop() || "file";
  const ext = getExt(fileName);
  const renderHtml = url.searchParams.get("render") === "1" && (ext === ".html" || ext === ".htm");
  const rangeHeader = request.headers.get("Range");

  const reqHost = (request.headers.get("x-forwarded-host") || request.headers.get("host") || url.hostname || "")
    .toLowerCase()
    .split(":")[0];
  const isCloudflareHost =
    reqHost === "whueis.phoenixlab.cv" ||
    reqHost.endsWith(".whueis.phoenixlab.cv") ||
    reqHost === "shantu-eis.pages.dev" ||
    reqHost.endsWith(".pages.dev") ||
    // [perf-patch] extra Cloudflare custom hosts (sync/config.json edgeHosts)
    reqHost === "whueis.dotuli.com" ||
    reqHost.endsWith(".whueis.dotuli.com") ||
    reqHost === "whueis.phoenixlab.cv" ||
    reqHost.endsWith(".whueis.phoenixlab.cv") ||
    false;
  const isChinaEdge = !isCloudflareHost || Boolean((request && request.eo) || (context && context.eo));
  const isCloudflare = !isChinaEdge;
  const isProbeReq = url.searchParams.get("probe") === "1";
  const emitAudit = (status, bytes, cacheStatus) => {
    if (isProbeReq) return;
    scheduleAuditLog(context, request, isChinaEdge, {
      host: reqHost,
      path: url.pathname,
      query: url.search.slice(1),
      status,
      bytes,
      cacheStatus,
    });
  };

  // 1. Edge POP Cache (Cloudflare `caches.default` OR Tencent EdgeOne Independent Cache via `eo.cacheKey`)
  // Supports GET + HEAD cache hits AND true HTTP 206 Partial Content byte-range slicing on EdgeOne POP HIT!
  // [perf-patch] Allow Cloudflare POP to cache Range (206) slices too (stored as 200 + x-edge-orig-status)
  const canCheckEdgeCache =
    isPinnedSha &&
    (request.method === "GET" || request.method === "HEAD") &&
    !url.searchParams.has("probe");
  const canUseEdgeCache =
    isPinnedSha && request.method === "GET" && !url.searchParams.has("probe");
  const edgeCache = typeof caches !== "undefined" && caches ? caches.default : null;
  const cacheKeyUrlStr = `${url.origin}/f/${ref}/${cleanEncodedPath}${renderHtml ? "?render=1" : ""}${!isChinaEdge && rangeHeader && request.method === "GET" ? (renderHtml ? "&" : "?") + "range=" + encodeURIComponent(rangeHeader) : ""}`;
  let cacheKey = null;

  if (canCheckEdgeCache && edgeCache) {
    try {
      cacheKey = isChinaEdge
        ? new Request(cacheKeyUrlStr, {
            method: "GET",
            eo: { cacheKey: `eis-f-v3:${ref}:${cleanEncodedPath}${renderHtml ? ":r1" : ""}` },
          })
        : new Request(cacheKeyUrlStr, { method: "GET" });
      const hit = await edgeCache.match(cacheKey);
      if (hit) {
        const hitHeaders = new Headers(hit.headers);
        hitHeaders.set("X-EIS-Cache", "HIT");
        hitHeaders.set("X-EIS-Runtime", isChinaEdge ? "eo-cn" : "cf-global");
        // [perf-patch] Unwrap cached 206 slice that Cache API stored as 200 + x-edge-orig-status
        if (Number(hitHeaders.get("x-edge-orig-status") || "0") === 206) {
          hitHeaders.delete("x-edge-orig-status");
          return new Response(request.method === "HEAD" ? null : hit.body, { status: 206, headers: hitHeaders });
        }

        if (request.method === "HEAD") {
          try { hit.body && hit.body.cancel && hit.body.cancel(); } catch {}
          if (hitHeaders.get("Content-Length")) hitHeaders.set("Accept-Ranges", "bytes");
          return new Response(null, { status: hit.status, headers: hitHeaders });
        }

        if (rangeHeader && hit.status === 200 && hit.body) {
          const hdrLen = Number(hitHeaders.get("Content-Length") || "0");
          if (hdrLen > 0 && hdrLen <= 25 * 1024 * 1024 && parseSingleRange(rangeHeader, hdrLen)) {
            try {
              if (hdrLen > 9 * 1024 * 1024 && typeof hit.blob === "function") {
                const blob = await hit.blob();
                const totalLen = blob.size;
                const rng = parseSingleRange(rangeHeader, totalLen);
                if (rng) {
                  const sliceLen = rng.end - rng.start + 1;
                  hitHeaders.set("Accept-Ranges", "bytes");
                  hitHeaders.set("Content-Range", `bytes ${rng.start}-${rng.end}/${totalLen}`);
                  hitHeaders.set("Content-Length", String(sliceLen));
                  hitHeaders.set("X-EIS-Range", "blob-slice");
                  emitAudit(206, totalLen, "HIT");
                  return new Response(blob.slice(rng.start, rng.end + 1), {
                    status: 206,
                    headers: hitHeaders,
                  });
                }
                emitAudit(200, totalLen, "HIT");
                return new Response(blob, { status: 200, headers: hitHeaders });
              }
              const ab = await hit.arrayBuffer();
              const totalLen = ab.byteLength;
              const rng = parseSingleRange(rangeHeader, totalLen);
              if (rng) {
                const sliceLen = rng.end - rng.start + 1;
                const sliceView = new Uint8Array(ab, rng.start, sliceLen);
                hitHeaders.set("Accept-Ranges", "bytes");
                hitHeaders.set("Content-Range", `bytes ${rng.start}-${rng.end}/${totalLen}`);
                hitHeaders.set("Content-Length", String(sliceLen));
                hitHeaders.set("X-EIS-Range", "ab-view");
                emitAudit(206, totalLen, "HIT");
                return new Response(sliceView, {
                  status: 206,
                  headers: hitHeaders,
                });
              }
              emitAudit(200, totalLen, "HIT");
              return new Response(ab, { status: 200, headers: hitHeaders });
            } catch {
              const retryHit = await edgeCache.match(cacheKey).catch(() => null);
              if (retryHit) {
                hitHeaders.set("X-EIS-Range", "fallback-200");
                emitAudit(retryHit.status, Number(hitHeaders.get("Content-Length") || "0"), "HIT");
                return new Response(retryHit.body, { status: retryHit.status, headers: hitHeaders });
              }
            }
          }
        }

        emitAudit(hit.status, Number(hitHeaders.get("Content-Length") || "0"), "HIT");
        return new Response(hit.body, { status: hit.status, headers: hitHeaders });
      }
    } catch {
      cacheKey = null;
    }
  }

  const ttl = isPinnedSha ? 31536000 : 3600;
  let upstreamRes = null;
  let fellBackToMain = false;
  let originTag = "gh";

  if (isChinaEdge) {
    // ================= TENCENT EDGEONE CHINA MAINLAND FAST PATH =================
    // Same-cloud Tencent EdgeOne China POP -> Tencent Cloud CNB China Mainland (~40-150ms, zero GFW!)
    const cnHeaders = { "User-Agent": "WHU-EIS-EdgeOne-China/2.1" };
    const cnOpts = {
      method: request.method,
      headers: cnHeaders,
      redirect: "follow",
      eo: { timeoutSetting: { connectTimeout: 4000, readTimeout: 12000 } },
    };

    upstreamRes = await tryFetchTimed(
      `https://cnb.cool/${CNB_OWNER}/${REPO}/-/git/raw/${ref}/${cleanEncodedPath}`,
      cnOpts,
      9000
    );
    if (upstreamRes) {
      originTag = "cnb-cn";
    }

    // If pinned SHA hasn't finished mirroring to CNB yet, immediately serve from CNB main!
    if (!upstreamRes && isPinnedSha) {
      upstreamRes = await tryFetchTimed(
        `https://cnb.cool/${CNB_OWNER}/${REPO}/-/git/raw/main/${cleanEncodedPath}`,
        cnOpts,
        9000
      );
      if (upstreamRes) {
        originTag = "cnb-cn-main";
        fellBackToMain = true;
      }
    }

    // Fallback to Fastly jsDelivr -> GitHub Raw only if CNB ever fails
    if (!upstreamRes) {
      const extHeaders = rangeHeader ? { ...cnHeaders, Range: rangeHeader } : cnHeaders;
      const extOpts = { method: request.method, headers: extHeaders, redirect: "follow" };
      upstreamRes = await tryFetchTimed(
        `https://fastly.jsdelivr.net/gh/${OWNER}/${REPO}@${ref}/${cleanEncodedPath}`,
        extOpts,
        8000
      );
      if (upstreamRes) originTag = "jsd-fallback";
      if (!upstreamRes) {
        upstreamRes = await tryFetchTimed(
          `https://raw.githubusercontent.com/${OWNER}/${REPO}/${ref}/${cleanEncodedPath}`,
          extOpts,
          10000
        );
        if (upstreamRes) originTag = "gh-fallback";
      }
      if (!upstreamRes && isPinnedSha) {
        upstreamRes = await tryFetchTimed(
          `https://raw.githubusercontent.com/${OWNER}/${REPO}/main/${cleanEncodedPath}`,
          extOpts,
          10000
        );
        if (upstreamRes) {
          originTag = "gh-main-fallback";
          fellBackToMain = true;
        }
      }
    }
  } else {
    // ================= CLOUDFLARE PAGES GLOBAL PATH =================
    const upstreamUrl = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${ref}/${cleanEncodedPath}`;
    const upstreamHeaders = new Headers();
    upstreamHeaders.set("User-Agent", "WHU-EIS-OpenCourseware-Edge/3.1");
    if (rangeHeader) {
      upstreamHeaders.set("Range", rangeHeader);
    }

    const fetchOpts = {
      method: request.method,
      headers: upstreamHeaders,
      redirect: "follow",
      cf: {
        cacheEverything: true,
        cacheTtlByStatus: { "200-299": ttl, "400-499": 0, "500-599": 0 },
      },
    };

    try {
      upstreamRes = await fetch(upstreamUrl, fetchOpts);
    } catch {
      upstreamRes = null;
    }

    if (!upstreamRes || (!upstreamRes.ok && upstreamRes.status !== 206)) {
      const jsdUrl = `https://cdn.jsdelivr.net/gh/${OWNER}/${REPO}@${ref}/${cleanEncodedPath}`;
      try {
        const alt = await fetch(jsdUrl, fetchOpts);
        if (alt.ok || alt.status === 206) {
          upstreamRes = alt;
          originTag = "jsd";
        }
      } catch {}
    }

    if ((!upstreamRes || (!upstreamRes.ok && upstreamRes.status !== 206)) && isPinnedSha) {
      const mainFetchOpts = {
        ...fetchOpts,
        cf: {
          cacheEverything: true,
          cacheTtlByStatus: { "200-299": 300, "400-499": 0, "500-599": 0 },
        },
      };
      const mainRawUrl = `https://raw.githubusercontent.com/${OWNER}/${REPO}/main/${cleanEncodedPath}`;
      try {
        const altMain = await fetch(mainRawUrl, mainFetchOpts);
        if (altMain.ok || altMain.status === 206) {
          upstreamRes = altMain;
          fellBackToMain = true;
          originTag = "gh-main";
        }
      } catch {}
      if (!fellBackToMain) {
        const mainJsdUrl = `https://cdn.jsdelivr.net/gh/${OWNER}/${REPO}@main/${cleanEncodedPath}`;
        try {
          const altMainJsd = await fetch(mainJsdUrl, mainFetchOpts);
          if (altMainJsd.ok || altMainJsd.status === 206) {
            upstreamRes = altMainJsd;
            fellBackToMain = true;
            originTag = "jsd-main";
          }
        } catch {}
      }
      if (!fellBackToMain) {
        const mainCnbUrl = `https://cnb.cool/${CNB_OWNER}/${REPO}/-/git/raw/main/${cleanEncodedPath}`;
        try {
          const altCnb = await fetch(mainCnbUrl, mainFetchOpts);
          if (altCnb.ok || altCnb.status === 206) {
            upstreamRes = altCnb;
            fellBackToMain = true;
            originTag = "cnb-fallback";
          }
        } catch {}
      }
    }
  }

  if (!upstreamRes) {
    return new Response("Upstream fetch error", {
      status: 502,
      headers: { ...corsHeaders(), "Cache-Control": "no-store" },
    });
  }
  if (!upstreamRes.ok && upstreamRes.status !== 206) {
    return new Response(`Upstream returned ${upstreamRes.status}`, {
      status: upstreamRes.status,
      headers: { ...corsHeaders(), "Cache-Control": "no-store" },
    });
  }

  const outHeaders = new Headers(corsHeaders());
  const detectedMime = renderHtml
    ? "text/html; charset=utf-8"
    : (MIME_BY_EXT[ext] || upstreamRes.headers.get("Content-Type") || "application/octet-stream");

  outHeaders.set("Content-Type", detectedMime);
  if (isChinaEdge) {
    const upRanges = upstreamRes.headers.get("Accept-Ranges");
    outHeaders.set("Accept-Ranges", upstreamRes.status === 206 || upRanges === "bytes" ? "bytes" : "none");
  } else {
    outHeaders.set("Accept-Ranges", upstreamRes.headers.get("Accept-Ranges") || "bytes");
  }
  outHeaders.set(
    "Cache-Control",
    isPinnedSha && !fellBackToMain
      ? "public, max-age=31536000, s-maxage=31536000, immutable"
      : "public, max-age=300, s-maxage=300"
  );
  outHeaders.set("X-EIS-Origin", originTag);
  outHeaders.set("X-EIS-Cache", "MISS");
  outHeaders.set("X-EIS-Runtime", isChinaEdge ? "eo-cn" : "cf-global");

  if (renderHtml) {
    outHeaders.set(
      "Content-Security-Policy",
      "sandbox allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads"
    );
  }

  for (const h of ["Content-Length", "Content-Range", "ETag", "Last-Modified"]) {
    const val = upstreamRes.headers.get(h);
    if (val) outHeaders.set(h, val);
  }

  if (!renderHtml) {
    const asciiFallback = sanitizeAsciiFallback(fileName);
    const utf8Encoded = encodeURIComponent(fileName).replace(/['()]/g, escape).replace(/\*/g, "%2A");
    outHeaders.set("Content-Disposition", `inline; filename="${asciiFallback}"; filename*=UTF-8''${utf8Encoded}`);
  }

  let outBody = request.method === "HEAD" ? null : upstreamRes.body;
  if (renderHtml && request.method === "GET" && upstreamRes.status === 200) {
    const rawText = await upstreamRes.text();
    outBody = injectSandboxStorageShim(rawText);
    outHeaders.delete("Content-Length");
    outHeaders.delete("ETag");
  }

  const response = new Response(outBody, {
    status: upstreamRes.status,
    headers: outHeaders,
  });

  const clBytes = Number(outHeaders.get("Content-Length") || "0");
  const withinCacheCap = !clBytes || clBytes <= 25 * 1024 * 1024;
  if (url.searchParams.get("cdebug") === "2") {
    const dbg = [];
    try {
      let cacheable = response.clone();
      if (response.status === 206) {
        const h = new Headers(response.headers);
        h.set("x-edge-orig-status", "206");
        cacheable = new Response(cacheable.body, { status: 200, headers: h });
      }
      dbg.push("st=" + response.status);
      dbg.push("key=" + (cacheKey ? "y" : "n"));
      dbg.push("hdrs=" + Array.from(cacheable.headers.keys()).join(","));
      await edgeCache.put(cacheKey, cacheable);
      dbg.push("put=ok");
      const m = await edgeCache.match(cacheKey);
      dbg.push("match=" + (m ? m.status : "none"));
    } catch (e) { dbg.push("ERR=" + (e && (e.message || e))); }
    const h2 = new Headers(response.headers);
    h2.set("X-Cdebug", dbg.join(" | "));
    return new Response(response.body, { status: response.status, headers: h2 });
  }
  if (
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
  }

  emitAudit(response.status, clBytes, "MISS");
  return response;
}
