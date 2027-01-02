// Unified Edge Function: /api/file
// Auto-adapts to BOTH Tencent EdgeOne Pages (China Mainland) AND Cloudflare Pages (Global):
// - Regular & 73 large Release downloads (`dl=1`): instant 302 redirect to Tencent Cloud CNB China Mainland
// - Live `contributors.json` & inline requests:
//   * On Tencent EdgeOne China Mainland (!request.cf): Tencent Cloud CNB primary + EdgeOne POP Cache (~50-150ms!)
//   * On Cloudflare Pages (request.cf): raw.githubusercontent.com primary + jsDelivr/CNB fallbacks

const OWNER = "shantu246";
const REPO = "whu-eis-open-source";
const CNB_OWNER = "whu-eis";
const BRANCH = "main";
const RELEASE_TAG = "v1.0-large-files";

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
  ".m": "text/plain; charset=utf-8",
  ".v": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Range, Content-Type",
    "Access-Control-Expose-Headers":
      "Content-Length, Content-Range, Accept-Ranges, Content-Disposition, Content-Type, X-EIS-Origin, X-EIS-Cache, X-EIS-Runtime",
  };
}

function encodePathSegments(p) {
  return p.split("/").map(encodeURIComponent).join("/");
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

async function tryFetchTimed(url, opts, timeoutMs = 9000) {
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

// Strict 0ms out-of-band EdgeOne audit hook (runs inside context.waitUntil AFTER response return)
function scheduleAuditLog(context, request, isChinaEdge, info) {
  try {
    if (!isChinaEdge || !context || typeof context.waitUntil !== "function") return;
    const env = context.env || {};
    const auditUrl = env.AUDIT_URL || env.AUDIT_INGEST_URL || "";
    const auditToken = env.AUDIT_TOKEN || env.AUDIT_INGEST_TOKEN || "";
    if (!auditUrl || !auditToken) return;
    if ((request.method || "GET").toUpperCase() !== "GET") return;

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
  const relPath = url.searchParams.get("path");
  const releaseAsset = url.searchParams.get("release");
  const isDownload = url.searchParams.get("dl") === "1";
  const customName = url.searchParams.get("name");
  const rawRef = url.searchParams.get("ref") || "";
  const isPinnedSha = /^[0-9a-f]{7,40}$/i.test(rawRef);
  const ref = isPinnedSha ? rawRef : BRANCH;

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
  const edgeCache = typeof caches !== "undefined" && caches ? caches.default : null;

  let upstreamUrl = "";
  let fileName = "file";

  if (relPath) {
    if (relPath.includes("..") || relPath.startsWith("/") || relPath.includes("\\")) {
      return new Response("Invalid path", { status: 400, headers: corsHeaders() });
    }
    // Instant Tencent Cloud China Mainland (CNB) fast-download redirect for regular files
    if (isDownload && relPath !== "contributors.json" && url.searchParams.get("src") !== "gh") {
      const cnbDlUrl = `https://cnb.cool/${CNB_OWNER}/${REPO}/-/git/raw/${BRANCH}/${encodePathSegments(relPath)}?download=true`;
      scheduleAuditLog(context, request, isChinaEdge, {
        host: reqHost,
        path: "/api/file",
        query: url.search.slice(1),
        status: 302,
        bytes: 0,
        cacheStatus: "CNB-302",
      });
      return new Response(null, {
        status: 302,
        headers: {
          ...corsHeaders(),
          Location: cnbDlUrl,
          "Cache-Control": "no-store",
        },
      });
    }
    upstreamUrl = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${ref}/${encodePathSegments(relPath)}`;
    fileName = customName || relPath.split("/").pop() || "file";
  } else if (releaseAsset) {
    if (!/^[A-Za-z0-9._-]+$/.test(releaseAsset)) {
      return new Response("Invalid release asset", { status: 400, headers: corsHeaders() });
    }
    // Smart China Mainland CNB Releases direct download for 100MB+ large textbook packs!
    if (isDownload && url.searchParams.get("src") !== "gh") {
      const cnbRelUrl = `https://cnb.cool/${CNB_OWNER}/${REPO}/-/releases/download/${RELEASE_TAG}/${encodeURIComponent(releaseAsset)}`;
      const relProbeKey =
        isChinaEdge && edgeCache
          ? new Request(`${url.origin}/__cnb_rel_ok/${encodeURIComponent(releaseAsset)}`, {
              method: "GET",
              eo: { cacheKey: `eis-rel-ok-v1:${releaseAsset}` },
            })
          : null;

      let cnbReady = false;
      if (relProbeKey && edgeCache) {
        try {
          const cachedOk = await edgeCache.match(relProbeKey);
          if (cachedOk) cnbReady = true;
        } catch {}
      }

      if (!cnbReady) {
        try {
          const probeCtrl = new AbortController();
          const probeTimer = setTimeout(() => probeCtrl.abort(), 1800);
          const headOpts = {
            method: "HEAD",
            redirect: "manual",
            signal: probeCtrl.signal,
            headers: { "User-Agent": "WHU-EIS-OpenCourseware-Edge/2.0" },
          };
          if (isCloudflare) {
            headOpts.cf = {
              cacheEverything: true,
              cacheTtlByStatus: { "200-399": 604800, "400-499": 300, "500-599": 60 },
            };
          }
          const headRes = await fetch(cnbRelUrl, headOpts);
          clearTimeout(probeTimer);
          if (headRes.ok || (headRes.status >= 300 && headRes.status < 400)) {
            cnbReady = true;
            if (relProbeKey && edgeCache && typeof context.waitUntil === "function") {
              try {
                context.waitUntil(
                  edgeCache
                    .put(relProbeKey, new Response("1", { headers: { "Cache-Control": "public, s-maxage=604800" } }))
                    .catch(() => {})
                );
              } catch {}
            }
          }
        } catch {}
      }

      if (cnbReady) {
        scheduleAuditLog(context, request, isChinaEdge, {
          host: reqHost,
          path: "/api/file",
          query: url.search.slice(1),
          status: 302,
          bytes: 0,
          cacheStatus: "CNB-302",
        });
        return new Response(null, {
          status: 302,
          headers: {
            ...corsHeaders(),
            Location: cnbRelUrl,
            "Cache-Control": "no-store",
          },
        });
      }
    }
    const ghRelUrl = `https://github.com/${OWNER}/${REPO}/releases/download/${RELEASE_TAG}/${encodeURIComponent(releaseAsset)}`;
    if (isDownload) {
      scheduleAuditLog(context, request, isChinaEdge, {
        host: reqHost,
        path: "/api/file",
        query: url.search.slice(1),
        status: 302,
        bytes: 0,
        cacheStatus: "GH-302",
      });
      return new Response(null, {
        status: 302,
        headers: {
          ...corsHeaders(),
          Location: ghRelUrl,
          "Cache-Control": "no-store",
        },
      });
    }
    upstreamUrl = ghRelUrl;
    fileName = customName || releaseAsset;
  } else {
    return new Response("Missing path or release parameter", { status: 400, headers: corsHeaders() });
  }

  const isLiveMeta = relPath === "contributors.json";
  const okTtl = isLiveMeta ? 60 : (isPinnedSha ? 31536000 : 86400);
  const rangeHeader = request.headers.get("Range");

  // EdgeOne POP Cache for inline GETs (`contributors.json` 60s, pinned files 1y)
  let eoCacheReq = null;
  if (isChinaEdge && edgeCache && relPath && request.method === "GET" && !isDownload && !rangeHeader) {
    try {
      eoCacheReq = new Request(`${url.origin}/api/file?path=${encodeURIComponent(relPath)}&ref=${isLiveMeta ? BRANCH : ref}`, {
        method: "GET",
        eo: { cacheKey: `eis-api-v2:${isLiveMeta ? BRANCH : ref}:${relPath}` },
      });
      const hit = await edgeCache.match(eoCacheReq);
      if (hit) {
        const hitHeaders = new Headers(hit.headers);
        hitHeaders.set("X-EIS-Cache", "HIT");
        hitHeaders.set("X-EIS-Runtime", "eo-cn");
        scheduleAuditLog(context, request, isChinaEdge, {
          host: reqHost,
          path: isLiveMeta ? "/" : "/api/file",
          query: isLiveMeta ? "" : url.search.slice(1),
          status: hit.status,
          bytes: isLiveMeta ? 0 : Number(hitHeaders.get("Content-Length") || "0"),
          cacheStatus: "HIT",
        });
        return new Response(hit.body, { status: hit.status, headers: hitHeaders });
      }
    } catch {
      eoCacheReq = null;
    }
  }

  let upstreamRes = null;
  let fellBackToMain = false;
  let originTag = "gh";

  if (isChinaEdge && relPath) {
    // Same-cloud Tencent Cloud China Mainland CNB primary (~50-150ms!)
    const encoded = encodePathSegments(relPath);
    const cnOpts = {
      method: request.method,
      headers: { "User-Agent": "WHU-EIS-EdgeOne-China/2.0" },
      redirect: "follow",
    };
    upstreamRes = await tryFetchTimed(
      `https://cnb.cool/${CNB_OWNER}/${REPO}/-/git/raw/${isLiveMeta ? BRANCH : ref}/${encoded}`,
      cnOpts,
      8000
    );
    if (upstreamRes) originTag = "cnb-cn";
    if (!upstreamRes && isPinnedSha && !isLiveMeta) {
      upstreamRes = await tryFetchTimed(
        `https://cnb.cool/${CNB_OWNER}/${REPO}/-/git/raw/${BRANCH}/${encoded}`,
        cnOpts,
        8000
      );
      if (upstreamRes) {
        originTag = "cnb-cn-main";
        fellBackToMain = true;
      }
    }
    if (!upstreamRes) {
      upstreamRes = await tryFetchTimed(
        `https://raw.githubusercontent.com/${OWNER}/${REPO}/${isLiveMeta ? BRANCH : ref}/${encoded}`,
        cnOpts,
        10000
      );
      if (upstreamRes) originTag = "gh-fallback";
    }
  } else {
    const upstreamHeaders = new Headers();
    upstreamHeaders.set("User-Agent", "WHU-EIS-OpenCourseware-Edge/2.0");
    if (rangeHeader) {
      upstreamHeaders.set("Range", rangeHeader);
    }

    const fetchOpts = {
      method: request.method,
      headers: upstreamHeaders,
      redirect: "follow",
    };
    if (isCloudflare) {
      fetchOpts.cf = {
        cacheEverything: true,
        cacheTtlByStatus: { "200-299": okTtl, "400-499": 0, "500-599": 0 },
      };
    }

    try {
      upstreamRes = await fetch(upstreamUrl, fetchOpts);
    } catch {
      upstreamRes = null;
    }

    if ((!upstreamRes || (!upstreamRes.ok && upstreamRes.status !== 206)) && relPath) {
      const jsdUrl = `https://cdn.jsdelivr.net/gh/${OWNER}/${REPO}@${ref}/${encodePathSegments(relPath)}`;
      try {
        const alt = await fetch(jsdUrl, fetchOpts);
        if (alt.ok || alt.status === 206) {
          upstreamRes = alt;
          originTag = "jsd";
        }
      } catch {}
    }

    if ((!upstreamRes || (!upstreamRes.ok && upstreamRes.status !== 206)) && relPath && isPinnedSha) {
      const mainFetchOpts = {
        ...fetchOpts,
      };
      if (isCloudflare) {
        mainFetchOpts.cf = {
          cacheEverything: true,
          cacheTtlByStatus: { "200-299": 300, "400-499": 0, "500-599": 0 },
        };
      }
      const mainRawUrl = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${encodePathSegments(relPath)}`;
      try {
        const altMain = await fetch(mainRawUrl, mainFetchOpts);
        if (altMain.ok || altMain.status === 206) {
          upstreamRes = altMain;
          fellBackToMain = true;
          originTag = "gh-main";
        }
      } catch {}
      if (!fellBackToMain) {
        const mainJsdUrl = `https://cdn.jsdelivr.net/gh/${OWNER}/${REPO}@${BRANCH}/${encodePathSegments(relPath)}`;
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
        const cnbFallbackUrl = `https://cnb.cool/${CNB_OWNER}/${REPO}/-/git/raw/${BRANCH}/${encodePathSegments(relPath)}`;
        try {
          const altCnb = await fetch(cnbFallbackUrl, mainFetchOpts);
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
  const ext = getExt(fileName);
  const detectedMime = MIME_BY_EXT[ext] || upstreamRes.headers.get("Content-Type") || "application/octet-stream";

  outHeaders.set("Content-Type", isDownload ? "application/octet-stream" : detectedMime);
  if (isChinaEdge) {
    const upRanges = upstreamRes.headers.get("Accept-Ranges");
    outHeaders.set("Accept-Ranges", upstreamRes.status === 206 || upRanges === "bytes" ? "bytes" : "none");
  } else {
    outHeaders.set("Accept-Ranges", upstreamRes.headers.get("Accept-Ranges") || "bytes");
  }
  const respTtl = fellBackToMain ? 300 : okTtl;
  outHeaders.set(
    "Cache-Control",
    isPinnedSha && !isLiveMeta && !fellBackToMain
      ? `public, max-age=${respTtl}, s-maxage=${respTtl}, immutable`
      : `public, max-age=${respTtl}, s-maxage=${respTtl}`
  );
  outHeaders.set("X-EIS-Origin", originTag);
  outHeaders.set("X-EIS-Cache", "MISS");
  outHeaders.set("X-EIS-Runtime", isChinaEdge ? "eo-cn" : "cf-global");

  for (const h of ["Content-Length", "Content-Range", "ETag", "Last-Modified"]) {
    const val = upstreamRes.headers.get(h);
    if (val) outHeaders.set(h, val);
  }

  const asciiFallback = sanitizeAsciiFallback(fileName);
  const utf8Encoded = encodeURIComponent(fileName).replace(/['()]/g, escape).replace(/\*/g, "%2A");
  if (isDownload) {
    outHeaders.set("Content-Disposition", `attachment; filename="${asciiFallback}"; filename*=UTF-8''${utf8Encoded}`);
  } else {
    outHeaders.set("Content-Disposition", `inline; filename="${asciiFallback}"; filename*=UTF-8''${utf8Encoded}`);
  }

  const response = new Response(request.method === "HEAD" ? null : upstreamRes.body, {
    status: upstreamRes.status,
    headers: outHeaders,
  });

  const clBytes = Number(outHeaders.get("Content-Length") || "0");
  if (eoCacheReq && edgeCache && response.status === 200 && !fellBackToMain && typeof context.waitUntil === "function") {
    if (!clBytes || clBytes <= 10 * 1024 * 1024) {
      try {
        context.waitUntil(edgeCache.put(eoCacheReq, response.clone()).catch(() => {}));
      } catch {}
    }
  }

  scheduleAuditLog(context, request, isChinaEdge, {
    host: reqHost,
    path: isLiveMeta && !isDownload ? "/" : "/api/file",
    query: isLiveMeta && !isDownload ? "" : url.search.slice(1),
    status: response.status,
    bytes: isLiveMeta && !isDownload ? 0 : clBytes,
    cacheStatus: "MISS",
  });

  return response;
}
