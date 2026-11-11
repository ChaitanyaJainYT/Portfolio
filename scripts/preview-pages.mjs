#!/usr/bin/env node
/**
 * Serves the static ./out directory locally, honoring NEXT_PUBLIC_BASE_PATH
 * the same way GitHub Pages will, so base-path bugs surface before deploy.
 *
 * Usage:  pnpm preview:pages
 *         NEXT_PUBLIC_BASE_PATH=/project-arcade pnpm build && pnpm preview:pages
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";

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
    const body = await readFile(file);
    const type = TYPES[extname(file).toLowerCase()] ?? "application/octet-stream";
    res.writeHead(200, { "content-type": type, "cache-control": "no-store" });
    res.end(body);
  } catch (err) {
    res.writeHead(500);
    res.end(String(err));
  }
}).listen(PORT, () => {
  const shown = BASE || "";
  console.log(`▶ Serving ./out at http://localhost:${PORT}${shown}/  (base path: "${BASE || "(none)"}")`);
});
