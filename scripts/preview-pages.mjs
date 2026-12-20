#!/usr/bin/env node
/**
 * Serves the static ./out directory locally, honoring NEXT_PUBLIC_BASE_PATH
 * the same way GitHub Pages will, so base-path bugs surface before deploy.
 * Like GitHub Pages, compressible responses are gzipped (Phase 9: measuring
 * Lighthouse against uncompressed 325 KB HTML badly overstates transfer).
 *
 * Usage:  pnpm preview:pages
 *         NEXT_PUBLIC_BASE_PATH=/project-arcade pnpm build && pnpm preview:pages
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { gzipSync } from "node:zlib";

const OUT = join(process.cwd(), "out");
const BASE = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
const PORT = Number(process.env.PORT ?? 4173);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};

/* Text-ish types GitHub Pages compresses (never images/fonts). */
const COMPRESSIBLE = new Set([
  ".html", ".js", ".css", ".json", ".svg", ".txt", ".xml", ".webmanifest",
]);
const gzCache = new Map(); // path -> { mtimeMs, buf }

async function resolveFile(urlPath) {
  // Strip base path, then map to file inside ./out
  let p = decodeURIComponent(urlPath.split("?")[0].split("#")[0]);
  if (BASE && (p === BASE || p.startsWith(BASE + "/"))) p = p.slice(BASE.length) || "/";
  if (!p.startsWith("/")) p = "/" + p;

  const rel = normalize(p).replace(/^([/\\])+/, "");
  const full = join(OUT, rel);
  if (!full.startsWith(OUT + sep) && full !== OUT) return null; // path traversal guard

  const candidates = p.endsWith("/") || p === ""
    ? [join(full, "index.html")]
    : [full, join(full, "index.html"), full + ".html", join(full, "404.html")];

  for (const c of candidates) {
    try {
      const s = await stat(c);
      if (s.isFile()) return c;
    } catch { /* try next */ }
  }
  // SPA-style fallback (GitHub Pages serves 404.html for unknown routes)
  try {
    const nf = join(OUT, "404.html");
    await stat(nf);
    return nf;
  } catch { /* no 404 */ }
  return null;
}

createServer(async (req, res) => {
  const file = await resolveFile(req.url || "/");
  if (!file) {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("404 Not Found");
    return;
  }
  try {
    const raw = await readFile(file);
    const ext = extname(file).toLowerCase();
    const type = TYPES[ext] ?? "application/octet-stream";
    const headers = { "content-type": type, "cache-control": "no-store" };
    let body = raw;

    const wantsGzip = /\bgzip\b/.test(String(req.headers["accept-encoding"] ?? ""));
    if (wantsGzip && COMPRESSIBLE.has(ext)) {
      let hit = gzCache.get(file);
      const mtimeMs = (await stat(file)).mtimeMs;
      if (!hit || hit.mtimeMs !== mtimeMs) {
        hit = { mtimeMs, buf: gzipSync(raw, { level: 6 }) };
        gzCache.set(file, hit);
      }
      body = hit.buf;
      headers["content-encoding"] = "gzip";
      headers.vary = "Accept-Encoding";
    }
    headers["content-length"] = String(body.byteLength);

    res.writeHead(200, headers);
    res.end(body);
  } catch (err) {
    res.writeHead(500);
    res.end(String(err));
  }
}).listen(PORT, () => {
  const shown = BASE || "";
  console.log(`▶ Serving ./out at http://localhost:${PORT}${shown}/  (base path: "${BASE || "(none)"}")`);
});
