/**
 * Diagnostic: find elements contributing to horizontal scroll at 360px,
 * separating real overflow from content clipped by overflow:hidden ancestors.
 * Complements tests/viewport-check.mjs (which only reports the symptom).
 *
 * Usage:  node tests/debug-overflow.mjs /          (expects preview on :4173)
 */
import { chromium } from "playwright";

const BASE = "http://localhost:4173";
const route = process.argv[2] ?? "/";

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.goto(BASE + route, { waitUntil: "load" });
await page.waitForTimeout(800);

const report = await page.evaluate(() => {
  const docW = document.documentElement.scrollWidth;
  const out = [];
  for (const el of document.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    if (r.right <= 361 || r.width === 0) continue;
    // Is it clipped by an ancestor with overflow hidden/clip?
    let clipped = false;
    let p = el.parentElement;
    while (p) {
      const s = getComputedStyle(p);
      if (s.overflowX === "hidden" || s.overflowX === "clip") { clipped = true; break; }
      p = p.parentElement;
    }
    const cs = getComputedStyle(el);
    if (cs.position === "fixed") continue; // fixed elements don't create scroll
    if (clipped) continue;
    out.push({
      tag: el.tagName.toLowerCase(),
      cls: (el.className?.baseVal ?? el.className ?? "").toString().slice(0, 90),
      right: Math.round(r.right),
      width: Math.round(r.width),
      text: (el.textContent ?? "").trim().slice(0, 60),
    });
  }
  return { docW, offenders: out.slice(0, 30) };
});

console.log(JSON.stringify(report, null, 2));
await browser.close();
