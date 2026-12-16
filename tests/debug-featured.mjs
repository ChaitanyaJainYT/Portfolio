/** Focused screenshots of #featured for visual review (not part of the suite). */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const OUT = "tests/artifacts";
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const errors = [];

for (const [name, viewport] of [
  ["desktop-1280", { width: 1280, height: 900 }],
  ["mobile-360", { width: 360, height: 800 }],
]) {
  const page = await browser.newPage({ viewport });
  page.on("console", (m) => m.type() === "error" && errors.push(`[${name}] ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`[${name}] pageerror: ${e.message}`));
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  await page.waitForTimeout(500);
  const section = page.locator("#featured");
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await section.screenshot({ path: `${OUT}/debug-${name}-featured.png` });

  // Basic layout probes
  const probe = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const rect = (el) => (el ? el.getBoundingClientRect() : null);
    const banner = q("#featured .lg\\:col-span-8");
    const title = q("#featured h3");
    const desc = title?.nextElementSibling;
    return {
      banner: rect(banner),
      title: title && { text: title.textContent, scrollW: title.scrollWidth, clientW: title.clientWidth },
      desc: desc && { scrollH: desc.scrollHeight, clientH: desc.clientHeight },
      docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      slideLabel: q("#featured [aria-roledescription='slide']")?.getAttribute("aria-label"),
      activeStrip: !!q("#featured [aria-current='true']"),
    };
  });
  console.log(name, JSON.stringify(probe, null, 2));
  await page.close();
}

await browser.close();
console.log(errors.length ? `CONSOLE ERRORS:\n${errors.join("\n")}` : "no console errors");
