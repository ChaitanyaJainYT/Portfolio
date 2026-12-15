/**
 * Diagnostic: verify basePath is applied exactly once to links/assets —
 * run against a `NEXT_PUBLIC_BASE_PATH=… npm run build` + preview:pages
 * with the same env. Fails loudly (doublePrefix) if a href gets prefixed twice.
 *
 * Usage:  NEXT_PUBLIC_BASE_PATH=/x npm run build && NEXT_PUBLIC_BASE_PATH=/x npm run preview:pages
 *         node tests/debug-basepath.mjs
 */
import { chromium } from "playwright";

const BASE = "http://localhost:4173/project-arcade";
const browser = await chromium.launch();
const page = await browser.newPage();
const consoleErrors = [];
page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
page.on("pageerror", (e) => consoleErrors.push(String(e)));

const resp = await page.goto(BASE + "/", { waitUntil: "load" });
await page.waitForTimeout(600);

const info = await page.evaluate(() => {
  const hrefs = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));
  const resume = hrefs.filter((h) => h && h.includes("resume"));
  const assets = [...document.querySelectorAll('link[rel="stylesheet"],script[src]')].map(
    (el) => el.getAttribute("href") || el.getAttribute("src"),
  );
  const nav = hrefs.filter((h) => h && (h.includes("projects") || h === "/project-arcade/"));
  return {
    resume,
    sampleAssets: assets.slice(0, 4),
    navSample: [...new Set(nav)].slice(0, 6),
    doublePrefix: [...hrefs, ...assets].filter((h) => h && h.includes("/project-arcade/project-arcade")),
    bodyText: document.body.innerText.includes("CHAITANYA.JS"),
    tiles: document.querySelectorAll("article.game-tile").length,
  };
});

console.log(JSON.stringify({ status: resp.status(), consoleErrors, ...info }, null, 2));
await browser.close();
