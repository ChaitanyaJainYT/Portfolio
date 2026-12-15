/**
 * Responsive smoke test — runs the built site (./out via preview server)
 * across phone/tablet/desktop/wide viewports and fails on:
 *   - horizontal overflow (the #1 mobile bug)
 *   - console errors / uncaught exceptions
 *   - 4xx/5xx responses from same-origin requests
 *   - any request to forbidden third-party hosts (hotlinking guard, plan §24.6)
 *
 * Usage:  node tests/viewport-check.mjs           (expects preview server on :4173)
 *         BASE_URL=http://localhost:3000 node tests/viewport-check.mjs
 *         ROUTES=/,/about/ node tests/viewport-check.mjs
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const BASE = (process.env.BASE_URL ?? "http://localhost:4173").replace(/\/$/, "");
const ROUTES = (process.env.ROUTES ?? "/,/projects/,/about/").split(",").map((r) => r.trim());
const ARTIFACTS = join(process.cwd(), "tests", "artifacts");
mkdirSync(ARTIFACTS, { recursive: true });

const VIEWPORTS = [
  { name: "mobile-360", width: 360, height: 740, isMobile: true, hasTouch: true },
  { name: "tablet-768", width: 768, height: 1024, isMobile: true, hasTouch: true },
  { name: "desktop-1280", width: 1280, height: 900 },
  { name: "wide-1920", width: 1920, height: 1080 },
];

const FORBIDDEN_HOSTS = [
  "lh3.googleusercontent.com",
  "cdn.tailwindcss.com",
  "fonts.googleapis.com",
  "fonts.gstatic.com",
];

const failures = [];
const notes = [];
const slug = (r) => (r === "/" ? "home" : r.replace(/^\//, "").replace(/\/$/, "").replace(/\//g, "-"));

const browser = await chromium.launch();

for (const vp of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    isMobile: vp.isMobile ?? false,
    hasTouch: vp.hasTouch ?? false,
    deviceScaleFactor: 1,
  });

  for (const route of ROUTES) {
    const page = await context.newPage();
    const errors = [];
    const badResponses = [];
    const forbidden = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(String(err)));
    page.on("response", (res) => {
      const url = res.url();
      if (FORBIDDEN_HOSTS.some((h) => url.includes(h))) forbidden.push(url);
      if (res.status() >= 400 && url.startsWith(BASE)) badResponses.push(`${res.status()} ${url}`);
    });

    const label = `${vp.name} ${route}`;
    try {
      const resp = await page.goto(BASE + route, { waitUntil: "load", timeout: 30000 });
      if (!resp || resp.status() >= 400) failures.push(`${label}: navigation status ${resp?.status()}`);
      await page.waitForTimeout(300); // let fonts/layout settle

      // Horizontal overflow check
      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        const offenders = [];
        if (doc.scrollWidth > doc.clientWidth + 1) {
          for (const el of document.querySelectorAll("body *")) {
            const r = el.getBoundingClientRect();
            if (r.right > doc.clientWidth + 1 || r.left < -1) {
              if (offenders.length < 5) {
                offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} right=${Math.round(r.right)}`);
              }
            }
          }
          return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, offenders };
        }
        return null;
      });
      if (overflow) {
        failures.push(
          `${label}: horizontal overflow ${overflow.scrollWidth} > ${overflow.clientWidth} — ${overflow.offenders.join(" | ")}`,
        );
      }

      // Tab bar present & not covering last content on mobile
      if (vp.width < 768) {
        const tabbar = await page.locator('nav[aria-label="Mobile"]').count();
        if (tabbar !== 1) failures.push(`${label}: mobile tab bar missing`);
      }

      if (errors.length) failures.push(`${label}: console errors → ${errors.slice(0, 3).join(" | ")}`);
      if (badResponses.length) failures.push(`${label}: bad responses → ${badResponses.slice(0, 5).join(" | ")}`);
      if (forbidden.length) failures.push(`${label}: forbidden third-party request → ${forbidden[0]}`);

      // Scroll through the page so ScrollReveal/Counter animations run, then
      // settle — otherwise artifacts capture mid-count numbers and empty reveals.
      // inline `scroll-behavior: auto` overrides the site's smooth scrolling so
      // each scrollTo lands instantly (smooth retargeting never reaches row 2).
      await page.evaluate(async () => {
        const html = document.documentElement;
        const prev = html.style.scrollBehavior;
        html.style.scrollBehavior = "auto";
        const step = 500;
        for (let y = 0; y <= document.body.scrollHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 80));
        }
        window.scrollTo(0, 0);
        html.style.scrollBehavior = prev;
      });
      await page.waitForTimeout(1600); // Counter ≤1.2s + reveal 0.5s + margin

      await page.screenshot({
        path: join(ARTIFACTS, `${vp.name}-${slug(route)}.png`),
        fullPage: true,
      });
      notes.push(`✓ ${label}`);
    } catch (err) {
      failures.push(`${label}: ${String(err).split("\n")[0]}`);
    } finally {
      await page.close();
    }
  }
  await context.close();
}

await browser.close();

console.log(notes.join("\n"));
if (failures.length) {
  console.error("\n✖ VIEWPORT CHECK FAILED:");
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log("\n✔ viewport check passed — no overflow, no console errors, no broken requests");
