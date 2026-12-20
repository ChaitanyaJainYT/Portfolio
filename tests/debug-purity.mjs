#!/usr/bin/env node
/**
 * Purity gate (plan §0.2 / §18): the built site must be fully
 * self-contained — zero external resource requests, and every
 * root-absolute URL must carry the base path (GitHub Pages serves the
 * site under /repo-name/, so a raw "/_next/…" or "/resume/…" 404s).
 *
 * Static analysis of ./out (no server needed):
 *  1. resource attributes (script/img/source/link/iframe/…) are local
 *  2. no banned third-party host appears anywhere in HTML/CSS/JS
 *     (CDN fonts, Tailwind CDN, Google usercontent, jsdelivr, …)
 *  3. root-absolute hrefs/srcs start with the base path
 *  4. CSS has no url(http…) or @import of an external sheet
 *
 * Base path is derived from BASE_URL's pathname (like debug-basepath).
 *
 *   NEXT_PUBLIC_BASE_PATH=/Portfolio npm run build
 *   BASE_URL=http://localhost:4173/Portfolio node tests/debug-purity.mjs
 */
import { readdir, readFile } from "node:fs/promises";
import { join, extname, relative } from "node:path";

const OUT = join(process.cwd(), "out");
const BASE_URL = (process.env.BASE_URL ?? "http://localhost:4173").replace(/\/$/, "");
const basePath = new URL(BASE_URL).pathname.replace(/\/$/, ""); // "/Portfolio" or ""
const origin = new URL(BASE_URL).origin;

/* Absolute URLs baked into the build point at the *deployed* origin, not
   the test server — allow both, plus the no-env localhost build default. */
const allowedOrigins = new Set([origin, "https://chaitanyajainyt.github.io", "http://localhost:3000"]);
try {
  if (process.env.NEXT_PUBLIC_SITE_URL)
    allowedOrigins.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).origin);
} catch { /* ignore malformed env */ }

/* <link> rels whose href the browser actually fetches. canonical/alternate
   are metadata, not requests — those are covered by the banned-host scan. */
const FETCHING_LINK_RE =
  /^(stylesheet|manifest|icon|shortcut icon|apple-touch-icon|apple-touch-icon-precomposed|preload|preconnect|prefetch|prerender|modulepreload|mask-icon|dns-prefetch)$/i;

let failed = 0;
const check = (cond, label) => {
  console.log(`  ${cond ? "✓" : "✗"} ${label}`);
  if (!cond) failed++;
};

/** Hosts that would mean a third-party request at runtime. */
const BANNED = [
  "fonts.googleapis.com",
  "fonts.gstatic.com",
  "cdn.tailwindcss.com",
  "lh3.googleusercontent.com",
  "cdn.jsdelivr.net",
  "unpkg.com",
  "cdnjs.cloudflare.com",
  "ajax.googleapis.com",
  "www.googletagmanager.com",
  "google-analytics.com",
];

/** Attributes that make the browser fetch something. */
const RESOURCE_ATTRS = [
  ["script", "src"],
  ["img", "src"],
  ["img", "srcset"],
  ["source", "src"],
  ["source", "srcset"],
  ["video", "src"],
  ["audio", "src"],
  ["iframe", "src"],
  ["embed", "src"],
  ["object", "data"],
  ["link", "href"],
  ["form", "action"],
];

async function walk(dir, files = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, files);
    else files.push(full);
  }
  return files;
}

const files = await walk(OUT);
const htmlFiles = files.filter((f) => extname(f) === ".html");
const cssFiles = files.filter((f) => extname(f) === ".css");
const jsFiles = files.filter((f) => extname(f) === ".js");

/* ---------- 1 + 3: resource attributes in HTML ---------- */
const attrRe = (tag, attr) =>
  new RegExp(`<${tag}\\b[^>]*\\b${attr}\\s*=\\s*["']([^"']*)["']`, "gi");

const badResources = [];
const badBasePath = [];
for (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  const rel = relative(OUT, file).replaceAll("\\", "/");
  for (const [tag, attr] of RESOURCE_ATTRS) {
    for (const m of html.matchAll(attrRe(tag, attr))) {
      const url = m[1].trim();
      /* <link> only counts when the rel fetches (skip canonical/alternate) */
      if (tag === "link") {
        const relAttr = html.slice(m.index, m.index + 400).match(/\brel\s*=\s*["']([^"']*)["']/i)?.[1];
        if (!relAttr || !FETCHING_LINK_RE.test(relAttr)) continue;
      }
      if (!url || url.startsWith("data:") || url.startsWith("#") || url.startsWith("mailto:"))
        continue;
      if (url.startsWith("//")) {
        badResources.push(`${rel}: <${tag} ${attr}="${url}"> (protocol-relative)`);
        continue;
      }
      if (/^https?:\/\//i.test(url)) {
        // Absolute URL: only our own origins (canonical/OG/JSON-LD) are fine.
        if (!allowedOrigins.has(new URL(url).origin))
          badResources.push(`${rel}: <${tag} ${attr}="${url}">`);
        else if (basePath && !url.startsWith(`${origin}${basePath}`) && ![...allowedOrigins].some((o) => url.startsWith(`${o}${basePath}`)))
          badResources.push(`${rel}: <${tag} ${attr}="${url}"> (missing base path)`);
        continue;
      }
      if (url.startsWith("/")) {
        // Root-absolute: must carry the base path (except basePath itself).
        if (basePath && url !== basePath && !url.startsWith(`${basePath}/`))
          badBasePath.push(`${rel}: <${tag} ${attr}="${url}">`);
      }
    }
  }
  /* bare <a href="/…"> navigation links (next/link output already carries
     the prefix; a raw one would escape /Portfolio/) */
  for (const m of html.matchAll(/<a\b[^>]*\bhref\s*=\s*["'](\/[^"']*)["']/gi)) {
    const url = m[1];
    if (basePath && url !== basePath && !url.startsWith(`${basePath}/`))
      badBasePath.push(`${rel}: <a href="${url}">`);
  }
}

check(badResources.length === 0, `no external resource requests (${badResources.slice(0, 3).join(" | ") || "clean"})`);
for (const r of badResources.slice(0, 10)) console.log(`      ↳ ${r}`);
check(badBasePath.length === 0, `root-absolute URLs carry base path "${basePath}" (${badBasePath.slice(0, 3).join(" | ") || "clean"})`);
for (const r of badBasePath.slice(0, 10)) console.log(`      ↳ ${r}`);

/* ---------- 2: banned hosts anywhere ---------- */
const hostFindings = [];
for (const file of [...htmlFiles, ...cssFiles, ...jsFiles]) {
  const text = await readFile(file, "utf8");
  const rel = relative(OUT, file).replaceAll("\\", "/");
  for (const host of BANNED) {
    if (text.toLowerCase().includes(host)) hostFindings.push(`${rel}: ${host}`);
  }
  // localhost/127.0.0.1 as an actual URL (constants in JS are harmless,
  // but never in HTML/CSS where something could be fetched from)
  if (extname(file) !== ".js" && /https?:\/\/(localhost|127\.0\.0\.1)/i.test(text))
    hostFindings.push(`${rel}: localhost URL`);
}
check(hostFindings.length === 0, `no banned third-party hosts (${hostFindings.slice(0, 3).join(" | ") || "clean"})`);
for (const r of hostFindings.slice(0, 10)) console.log(`      ↳ ${r}`);

/* ---------- 4: external CSS imports/url() ---------- */
const cssFindings = [];
for (const file of cssFiles) {
  const css = await readFile(file, "utf8");
  const rel = relative(OUT, file).replaceAll("\\", "/");
  if (/@import\s+["']?https?:\/\//i.test(css)) cssFindings.push(`${rel}: external @import`);
  for (const m of css.matchAll(/url\(\s*["']?(https?:\/\/[^"')]+)/gi)) {
    if (!m[1].startsWith(origin)) cssFindings.push(`${rel}: url(${m[1]})`);
  }
}
check(cssFindings.length === 0, `CSS self-contained (${cssFindings.slice(0, 3).join(" | ") || "clean"})`);
for (const r of cssFindings.slice(0, 10)) console.log(`      ↳ ${r}`);

console.log(`\nscanned ${htmlFiles.length} html, ${cssFiles.length} css, ${jsFiles.length} js files under out/`);
if (failed > 0) {
  console.log(`\n✗ ${failed} purity check(s) failed`);
  process.exit(1);
}
console.log("\n✓ purity check passed — zero external requests");
