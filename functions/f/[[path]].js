// Cloudflare Pages Function: /f/<ref>/<repo-path>
// Path-based immutable Edge CDN proxy for WHU-EIS course files:
// - Explicit Cloudflare POP Edge Cache (`caches.default`) for <15ms cache hits on pinned SHAs
// - Supports `?render=1` for `.html`/`.htm` interactive study notes (sandboxed CSP fullscreen view on mobile/desktop!)
// - Full HTTP 206 Range streaming for large PDFs
// - Automatic fallback to jsDelivr if raw.githubusercontent.com hiccups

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
    "Access-Control-Expose-Headers": "Content-Length, Content-Range, Accept-Ranges, Content-Disposition, Content-Type",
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

const SANDBOX_STORAGE_SHIM = `<script>(function(){try{window.localStorage.getItem('__eis_t')}catch(e){function mk(){var m=Object.create(null);return{getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},setItem:function(k,v){m[String(k)]=String(v)},removeItem:function(k){delete m[String(k)]},clear:function(){m=Object.create(null)},key:function(i){return Object.keys(m)[i]||null},get length(){return Object.keys(m).length}}}try{Object.defineProperty(window,'localStorage',{value:mk(),configurable:true})}catch(_){}try{Object.defineProperty(window,'sessionStorage',{value:mk(),configurable:true})}catch(_){}}})();</script>`;

function injectSandboxStorageShim(html) {
  const m = /<head\b[^>]*>/i.exec(html);
  if (m) {
    const pos = m.index + m[0].length;
    return html.slice(0, pos) + SANDBOX_STORAGE_SHIM + html.slice(pos);
  }
  return SANDBOX_STORAGE_SHIM + html;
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

  // [perf-patch] Cache BOTH full GETs and Range (206) slices at the POP (206 stored as 200 + x-edge-orig-status)
  const canUseEdgeCache = isPinnedSha && request.method === "GET" && !url.searchParams.has("probe");
  const edgeCache = typeof caches !== "undefined" ? caches.default : null;
  const cacheKeyUrl = new URL(url.origin + "/f/" + ref + "/" + cleanEncodedPath + (renderHtml ? "?render=1" : "") + (rangeHeader ? (renderHtml ? "&" : "?") + "range=" + encodeURIComponent(rangeHeader) : ""));
  const cacheKey = new Request(cacheKeyUrl.toString(), { method: "GET" });

  if (canUseEdgeCache && edgeCache) {
    try {
      const hit = await edgeCache.match(cacheKey);
      if (hit) {
        const hitHeaders = new Headers(hit.headers);
        const origStatus = Number(hitHeaders.get("x-edge-orig-status") || hit.status);
        hitHeaders.delete("x-edge-orig-status");
        return new Response(hit.body, { status: origStatus, headers: hitHeaders });
      }
    } catch {}
  }

  const upstreamUrl = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${ref}/${cleanEncodedPath}`;
  const upstreamHeaders = new Headers();
  upstreamHeaders.set("User-Agent", "WHU-EIS-OpenCourseware-Edge/3.0");
  if (rangeHeader) {
    upstreamHeaders.set("Range", rangeHeader);
  }

  const ttl = isPinnedSha ? 31536000 : 3600;
  const fetchOpts = {
    method: request.method,
    headers: upstreamHeaders,
    redirect: "follow",
    cf: {
      cacheEverything: true,
      cacheTtlByStatus: { "200-299": ttl, "400-499": 0, "500-599": 0 },
    },
  };

  let upstreamRes = null;
  let fellBackToMain = false;
  try {
    upstreamRes = await fetch(upstreamUrl, fetchOpts);
  } catch {
    upstreamRes = null;
  }

  if (!upstreamRes || (!upstreamRes.ok && upstreamRes.status !== 206)) {
    const jsdUrl = `https://cdn.jsdelivr.net/gh/${OWNER}/${REPO}@${ref}/${cleanEncodedPath}`;
    try {
      const alt = await fetch(jsdUrl, fetchOpts);
      if (alt.ok || alt.status === 206) upstreamRes = alt;
    } catch {}
  }

  // Auto-fallback to `main` if a stale client asks for a newer file under an older commit SHA!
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
      }
    } catch {}
    if (!fellBackToMain) {
      const mainJsdUrl = `https://cdn.jsdelivr.net/gh/${OWNER}/${REPO}@main/${cleanEncodedPath}`;
      try {
        const altMainJsd = await fetch(mainJsdUrl, mainFetchOpts);
        if (altMainJsd.ok || altMainJsd.status === 206) {
          upstreamRes = altMainJsd;
          fellBackToMain = true;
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
        }
      } catch {}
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
  outHeaders.set("Accept-Ranges", upstreamRes.headers.get("Accept-Ranges") || "bytes");
  outHeaders.set(
    "Cache-Control",
    isPinnedSha && !fellBackToMain
      ? "public, max-age=31536000, s-maxage=31536000, immutable"
      : "public, max-age=300, s-maxage=300"
  );

  if (renderHtml) {
    // Isolate standalone rendered HTML notes from parent origin cookies/storage while allowing interactive scripts, forms & downloads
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

  if (canUseEdgeCache && !fellBackToMain && edgeCache && (response.status === 200 || response.status === 206)) {
    try {
      let cacheable = response.clone();
      if (response.status === 206) {
        const h = new Headers(response.headers);
        h.set("x-edge-orig-status", "206");
        cacheable = new Response(response.clone().body, { status: 200, headers: h });
      }
      context.waitUntil(edgeCache.put(cacheKey, cacheable));
    } catch {}
  }

  return response;
}
