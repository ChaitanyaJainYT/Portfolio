#!/usr/bin/env node
/**
 * Bundle-size gate (plan §16): first-load JS for `/` must stay within
 * ~180 KB gzipped. Parses out/index.html for its <script src> tags, gzips
 * each referenced chunk and sums them — exactly what the browser fetches
 * on first paint (shared chunks counted once).
 *
 * Fails (exit 1) when `/` exceeds the budget; other routes are reported
 * for visibility. CSS is listed but not part of the JS budget.
 *
 *   npm run build && node scripts/check-bundle.mjs
 */
import { readFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const OUT = join(process.cwd(), "out");
const BUDGET_KB = Number(process.env.BUNDLE_BUDGET_KB ?? 180);
const BUDGET = BUDGET_KB * 1024;
const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

/** Map a URL path from the HTML to a file inside ./out (base path aware). */
function toOutFile(urlPath) {
  let p = decodeURIComponent(urlPath.split("?")[0]);
  if (BASE_PATH && (p === BASE_PATH || p.startsWith(`${BASE_PATH}/`)))
    p = p.slice(BASE_PATH.length) || "/";
  return join(OUT, p.replace(/^\//, ""));
}

let failed = 0;
const check = (cond, label) => {
  console.log(`  ${cond ? "✓" : "✗"} ${label}`);
  if (!cond) failed++;
};

async function firstLoadJs(page) {
  const html = await readFile(join(OUT, page, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script\b[^>]*>[^]*?<\/script>|<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi)];
  const srcs = [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi)]
    .map((m) => ({ src: m[1], tag: m[0] }))
    .filter((s) => s.src.startsWith("/")); // skip external
  /* noModule scripts (core-js polyfills) are NEVER downloaded by evergreen
     browsers — count them separately as the legacy-only overhead. */
  const legacy = srcs.filter((s) => /noModule/i.test(s.tag));
  const modern = srcs.filter((s) => !/noModule/i.test(s.tag));
  void scripts;

  const seen = new Set();
  let js = 0;
  let css = 0;
  let legacyJs = 0;
  for (const { src } of modern) {
    const file = toOutFile(src);
    if (seen.has(file)) continue;
    seen.add(file);
    try {
      await stat(file);
    } catch {
      console.log(`      ! missing ${src}`);
      failed++;
      continue;
    }
    js += gzipSync(await readFile(file)).byteLength;
  }
  for (const { src } of legacy) {
    try {
      legacyJs += gzipSync(await readFile(toOutFile(src))).byteLength;
    } catch { /* optional */ }
  }
  for (const m of html.matchAll(/<link\b[^>]*rel\s*=\s*["']stylesheet["'][^>]*\bhref\s*=\s*["']([^"']+)["']/gi)) {
    try {
      css += gzipSync(await readFile(toOutFile(m[1]))).byteLength;
    } catch { /* optional */ }
  }
  return { js, css, legacyJs, scripts: seen.size };
}

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
/* Sample one project detail page — derived from the export so content
   changes never leave a stale slug behind (was hardcoded). */
const projectSlugs = (await readdir(join(OUT, "projects"), { withFileTypes: true }))
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();
const routes = ["", "projects", ...(projectSlugs[0] ? [`projects/${projectSlugs[0]}`] : []), "about"];

console.log(`bundle check — budget ${BUDGET_KB} KB gzipped first-load JS for "/"\n`);
for (const route of routes) {
  const { js, css, legacyJs, scripts } = await firstLoadJs(route);
  const label = route ? `/${route}/` : "/";
  const detail = `${kb(js)} JS (${scripts} scripts, ${kb(css)} css${legacyJs ? `, +${kb(legacyJs)} nomodule polyfills` : ""})`;
  if (route === "") {
    check(js <= BUDGET, `${label}: ${detail} ≤ ${BUDGET_KB} KB`);
  } else {
    const mark = js <= BUDGET ? "✓" : "✗";
    console.log(`  ${mark} ${label}: ${detail}`);
  }
}

if (failed > 0) {
  console.log(`\n✗ bundle check failed (${failed})`);
  process.exit(1);
}
console.log("\n✓ bundle check passed");
