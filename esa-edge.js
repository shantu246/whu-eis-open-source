// Aliyun ESA Pages Edge Function (v44): handles /f/<ref>/<path> and /api/file
// - Uses Aliyun ESA's native global `cache.get()` / `cache.put()` API (with required http:// key!)
// - Caches BOTH pinned-SHA full GET files (<=8MB) AND HTTP 206 Range PDF chunks (<=2MB) at the edge POP
// - Full parity with Cloudflare Pages Functions (Range 206, ?render=1 sandboxed HTML, ?dl=1 UTF-8 downloads, CORS)
// - Delegates all static site requests to env.Assets.fetch(request)

const OWNER = "shantu246";
const REPO = "whu-eis-open-source";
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
    "Access-Control-Expose-Headers": "Content-Length, Content-Range, Accept-Ranges, Content-Disposition, Content-Type, X-WHU-Edge-Cache",
  };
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

function encodePathSegments(p) {
  return p.split("/").map(encodeURIComponent).join("/");
}

async function fetchWithFallbacks(urls, method, headers) {
  for (const target of urls) {
    try {
      const res = await fetch(target, { method, headers, redirect: "follow" });
      if (res && (res.ok || res.status === 206)) return res;
    } catch {}
  }
  return null;
}

// Aliyun ESA Cache API helper (`cache.get`/`cache.put` requires http:// URL key!)
async function esaCacheGet(httpKey) {
  try {
    if (typeof cache !== "undefined" && typeof cache.get === "function") {
      return await cache.get(httpKey);
    }
    if (typeof caches !== "undefined" && caches.default) {
      return await caches.default.match(httpKey);
    }
  } catch {}
  return undefined;
}

function esaCachePut(httpKey, resp, ctx) {
  try {
    let p = null;
    if (typeof cache !== "undefined" && typeof cache.put === "function") {
      p = cache.put(httpKey, resp);
    } else if (typeof caches !== "undefined" && caches.default) {
      p = caches.default.put(httpKey, resp);
    }
    if (p && ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(p.catch(() => {}));
    } else if (p && typeof p.catch === "function") {
      p.catch(() => {});
    }
  } catch {}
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

async function handlePathProxy(request, url, ctx) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders() });
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", { status: 405, headers: corsHeaders() });
  }

  const rawTail = url.pathname.slice(3);
  const firstSlash = rawTail.indexOf("/");
  if (firstSlash <= 0) return new Response("Invalid path", { status: 400, headers: corsHeaders() });

  const rawRef = rawTail.slice(0, firstSlash);
  const encodedRest = rawTail.slice(firstSlash + 1);
  if (!encodedRest) return new Response("Invalid path", { status: 400, headers: corsHeaders() });

  const isPinnedSha = /^[0-9a-f]{7,40}$/i.test(rawRef);
  const ref = isPinnedSha ? rawRef : BRANCH;

  let decodedRest = "";
  try {
    decodedRest = decodeURIComponent(encodedRest);
  } catch {
    return new Response("Malformed path encoding", { status: 400, headers: corsHeaders() });
  }
  if (decodedRest.includes("..") || decodedRest.startsWith("/") || decodedRest.includes("\\")) {
    return new Response("Invalid path", { status: 400, headers: corsHeaders() });
  }

  const cleanEncodedPath = encodePathSegments(decodedRest);
  const fileName = decodedRest.split("/").pop() || "file";
  const ext = getExt(fileName);
  const renderHtml = url.searchParams.get("render") === "1" && (ext === ".html" || ext === ".htm");
  const rangeHeader = (request.headers.get("Range") || "").trim();

  // Aliyun ESA Cache API requires http:// key (never https://)
  const canUseEdgeCache = isPinnedSha && request.method === "GET" && !url.searchParams.has("probe");
  const cacheSuffix =
    (renderHtml ? "?render=1" : "") +
    (rangeHeader ? (renderHtml ? "&" : "?") + "esa_rng=" + encodeURIComponent(rangeHeader) : "");
  const httpCacheKey = `http://${url.host}/f/${ref}/${cleanEncodedPath}${cacheSuffix}`;

  if (canUseEdgeCache) {
    const hit = await esaCacheGet(httpCacheKey);
    if (hit) {
      const origStatus = Number(hit.headers.get("X-Esa-Orig-Status") || hit.status || 200);
      const hitHeaders = new Headers(hit.headers);
      hitHeaders.delete("X-Esa-Orig-Status");
      hitHeaders.set("X-WHU-Edge-Cache", "HIT");
      for (const [k, v] of Object.entries(corsHeaders())) hitHeaders.set(k, v);
      return new Response(hit.body, { status: origStatus, headers: hitHeaders });
    }
  }

  const upstreamHeaders = new Headers();
  upstreamHeaders.set("User-Agent", "WHU-EIS-OpenCourseware-ESA/2.0");
  if (rangeHeader) {
    upstreamHeaders.set("Range", rangeHeader);
    upstreamHeaders.set("Accept-Encoding", "identity");
  }

  const upstreams = [
    `https://raw.githubusercontent.com/${OWNER}/${REPO}/${ref}/${cleanEncodedPath}`,
    `https://cdn.jsdelivr.net/gh/${OWNER}/${REPO}@${ref}/${cleanEncodedPath}`,
    `https://fastly.jsdelivr.net/gh/${OWNER}/${REPO}@${ref}/${cleanEncodedPath}`,
    ...(isPinnedSha
      ? [
          `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${cleanEncodedPath}`,
          `https://cdn.jsdelivr.net/gh/${OWNER}/${REPO}@${BRANCH}/${cleanEncodedPath}`,
        ]
      : []),
  ];
  const upstreamRes = await fetchWithFallbacks(upstreams, request.method, upstreamHeaders);
  if (!upstreamRes) {
    return new Response("Upstream fetch error", {
      status: 502,
      headers: { ...corsHeaders(), "Cache-Control": "no-store" },
    });
  }

  const outHeaders = new Headers(corsHeaders());
  const detectedMime = renderHtml
    ? "text/html; charset=utf-8"
    : (MIME_BY_EXT[ext] || upstreamRes.headers.get("Content-Type") || "application/octet-stream");

  outHeaders.set("Content-Type", detectedMime);
  outHeaders.set("Accept-Ranges", upstreamRes.headers.get("Accept-Ranges") || "bytes");
  outHeaders.set(
    "Cache-Control",
    isPinnedSha ? "public, max-age=31536000, s-maxage=31536000, immutable" : "public, max-age=3600, s-maxage=3600"
  );
  outHeaders.set("X-WHU-Edge-Cache", "MISS");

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

  if (renderHtml && request.method === "GET" && upstreamRes.status === 200) {
    const rawText = await upstreamRes.text();
    const safeText = injectSandboxStorageShim(rawText);
    outHeaders.delete("Content-Length");
    outHeaders.delete("ETag");
    const resp = new Response(safeText, { status: 200, headers: outHeaders });
    if (canUseEdgeCache) {
      const cacheHeaders = new Headers(outHeaders);
      cacheHeaders.set("Cache-Control", "public, max-age=2592000");
      esaCachePut(httpCacheKey, new Response(safeText, { status: 200, headers: cacheHeaders }), ctx);
    }
    return resp;
  }

  const contentLen = Number(upstreamRes.headers.get("Content-Length") || "0");
  const shouldCache =
    canUseEdgeCache &&
    (upstreamRes.status === 200 || upstreamRes.status === 206) &&
    contentLen > 0 &&
    contentLen <= (rangeHeader ? 2 * 1024 * 1024 : 20 * 1024 * 1024);

  if (shouldCache) {
    // Store 206 chunks wrapped as status 200 (with X-Esa-Orig-Status: 206) so ESA Cache accepts Range slices!
    const [clientStream, cacheStream] = upstreamRes.body.tee();
    const cacheHeaders = new Headers(outHeaders);
    cacheHeaders.set("Cache-Control", "public, max-age=2592000");
    if (upstreamRes.status === 206) {
      cacheHeaders.set("X-Esa-Orig-Status", "206");
    }
    esaCachePut(httpCacheKey, new Response(cacheStream, { status: 200, headers: cacheHeaders }), ctx);
    return new Response(clientStream, { status: upstreamRes.status, headers: outHeaders });
  }

  return new Response(request.method === "HEAD" ? null : upstreamRes.body, {
    status: upstreamRes.status,
    headers: outHeaders,
  });
}

async function handleApiFile(request, url) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders() });
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", { status: 405, headers: corsHeaders() });
  }

  const relPath = url.searchParams.get("path");
  const releaseAsset = url.searchParams.get("release");
  const isDownload = url.searchParams.get("dl") === "1";
  const customName = url.searchParams.get("name");
  const rawRef = url.searchParams.get("ref") || "";
  const isPinnedSha = /^[0-9a-f]{7,40}$/i.test(rawRef);
  const ref = isPinnedSha ? rawRef : BRANCH;

  let upstreams = [];
  let fileName = "file";

  if (relPath) {
    if (relPath.includes("..") || relPath.startsWith("/") || relPath.includes("\\")) {
      return new Response("Invalid path", { status: 400, headers: corsHeaders() });
    }
    const ep = encodePathSegments(relPath);
    upstreams = [
      `https://raw.githubusercontent.com/${OWNER}/${REPO}/${ref}/${ep}`,
      `https://cdn.jsdelivr.net/gh/${OWNER}/${REPO}@${ref}/${ep}`,
      `https://fastly.jsdelivr.net/gh/${OWNER}/${REPO}@${ref}/${ep}`,
      ...(isPinnedSha
        ? [
            `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${ep}`,
            `https://cdn.jsdelivr.net/gh/${OWNER}/${REPO}@${BRANCH}/${ep}`,
          ]
        : []),
    ];
    fileName = customName || relPath.split("/").pop() || "file";
  } else if (releaseAsset) {
    if (!/^[A-Za-z0-9._-]+$/.test(releaseAsset)) {
      return new Response("Invalid release asset", { status: 400, headers: corsHeaders() });
    }
    upstreams = [`https://github.com/${OWNER}/${REPO}/releases/download/${RELEASE_TAG}/${encodeURIComponent(releaseAsset)}`];
    fileName = customName || releaseAsset;
  } else {
    return new Response("Missing path or release parameter", { status: 400, headers: corsHeaders() });
  }

  const upstreamHeaders = new Headers();
  upstreamHeaders.set("User-Agent", "WHU-EIS-OpenCourseware-ESA/2.0");
  const rangeHeader = request.headers.get("Range");
  if (rangeHeader) {
    upstreamHeaders.set("Range", rangeHeader);
    upstreamHeaders.set("Accept-Encoding", "identity");
  }

  const upstreamRes = await fetchWithFallbacks(upstreams, request.method, upstreamHeaders);
  if (!upstreamRes) {
    return new Response("Upstream fetch error", {
      status: 502,
      headers: { ...corsHeaders(), "Cache-Control": "no-store" },
    });
  }

  const outHeaders = new Headers(corsHeaders());
  const ext = getExt(fileName);
  const detectedMime = MIME_BY_EXT[ext] || upstreamRes.headers.get("Content-Type") || "application/octet-stream";
  const isLiveMeta = relPath === "contributors.json";
  const okTtl = isLiveMeta ? 60 : (isPinnedSha ? 31536000 : 86400);

  outHeaders.set("Content-Type", isDownload ? "application/octet-stream" : detectedMime);
  outHeaders.set("Accept-Ranges", upstreamRes.headers.get("Accept-Ranges") || "bytes");
  outHeaders.set(
    "Cache-Control",
    isPinnedSha && !isLiveMeta
      ? `public, max-age=${okTtl}, s-maxage=${okTtl}, immutable`
      : `public, max-age=${okTtl}, s-maxage=${okTtl}`
  );

  for (const h of ["Content-Length", "Content-Range", "ETag", "Last-Modified"]) {
    const val = upstreamRes.headers.get(h);
    if (val) outHeaders.set(h, val);
  }

  const asciiFallback = sanitizeAsciiFallback(fileName);
  const utf8Encoded = encodeURIComponent(fileName).replace(/['()]/g, escape).replace(/\*/g, "%2A");
  outHeaders.set(
    "Content-Disposition",
    `${isDownload ? "attachment" : "inline"}; filename="${asciiFallback}"; filename*=UTF-8''${utf8Encoded}`
  );

  return new Response(request.method === "HEAD" ? null : upstreamRes.body, {
    status: upstreamRes.status,
    headers: outHeaders,
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/f/")) {
      return handlePathProxy(request, url, ctx);
    }
    if (url.pathname === "/api/file") {
      return handleApiFile(request, url);
    }
    if (env && env.Assets && typeof env.Assets.fetch === "function") {
      return env.Assets.fetch(request);
    }
    return new Response("Not Found", { status: 404 });
  },
};
