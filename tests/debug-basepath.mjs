#!/usr/bin/env node
/**
 * Diagnostic: verify basePath is applied exactly once to links/assets —
 * run against a `NEXT_PUBLIC_BASE_PATH=… npm run build` + preview:pages
 * with the same env. Fails loudly (exit 1) on doublePrefix, console errors,
 * a non-200 home page or missing content.
 *
 * Usage:  NEXT_PUBLIC_BASE_PATH=/x npm run build && NEXT_PUBLIC_BASE_PATH=/x npm run preview:pages
 *         node tests/debug-basepath.mjs
 *         BASE_URL=http://localhost:4173/x node tests/debug-basepath.mjs
 */
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

/* Assert against the live handle from content (never a hardcoded copy). */
const { handle } = JSON.parse(readFileSync("content/profile.json", "utf8"));

const BASE = (
  process.env.BASE_URL ?? "http://localhost:4173/project-arcade"
).replace(/\/$/, "");
/** Base path as a leading-slash prefix ("/x") or "" for the plain origin. */
const basePath = new URL(BASE).pathname.replace(/\/$/, "");

const browser = await chromium.launch();
const page = await browser.newPage();
const consoleErrors = [];
page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
page.on("pageerror", (e) => consoleErrors.push(String(e)));

const resp = await page.goto(BASE + "/", { waitUntil: "load" });
await page.waitForTimeout(600);

const info = await page.evaluate(
  ({ bp, bpHandle }) => {
  const hrefs = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));
  const assets = [...document.querySelectorAll('link[rel="stylesheet"],script[src]')].map(
    (el) => el.getAttribute("href") || el.getAttribute("src"),
  );
  const nav = hrefs.filter(
    (h) => h && (h.includes("projects") || h === `${bp}/`),
  );
  return {
    resume: hrefs.filter((h) => h && h.includes("resume")),
    // Plain <a> file links must carry the base prefix themselves (the
    // router does not touch them) — a raw "/resume/…" would 404 on Pages.
    resumePrefixOk: hrefs
      .filter((h) => h && h.includes("resume"))
      .every((h) => h.startsWith("http") || h.startsWith(bp ? `${bp}/` : "/")),
    sampleAssets: assets.slice(0, 4),
    navSample: [...new Set(nav)].slice(0, 6),
    doublePrefix: [...hrefs, ...assets].filter(
      (h) => h && bp && h.includes(`${bp}${bp}`),
    ),
    bodyText: document.body.innerText.includes(bpHandle),
    tiles: document.querySelectorAll("article.game-tile").length,
  };
}, { bp: basePath, bpHandle: handle });

const result = { status: resp.status(), consoleErrors, basePath, ...info };
console.log(JSON.stringify(result, null, 2));

const ok =
  result.status === 200 &&
  consoleErrors.length === 0 &&
  info.doublePrefix.length === 0 &&
  info.resumePrefixOk &&
  info.bodyText &&
  info.tiles > 0;
await browser.close();
if (!ok) {
  console.error(
    `✗ base path check failed${info.resumePrefixOk ? "" : " (resume href missing base prefix)"}`,
  );
  process.exit(1);
}
console.log("✓ base path check passed");
