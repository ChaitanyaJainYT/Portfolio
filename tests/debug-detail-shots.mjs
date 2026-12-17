/** Viewport screenshots of the project detail page for visual review. */
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const browser = await chromium.launch();

const d = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await d.goto(`${BASE}/projects/ai-incident-analyzer/`, { waitUntil: "load" });
await d.waitForTimeout(900);
await d.screenshot({ path: "tests/artifacts/detail-review-desktop-top.png" });
await d.evaluate(() => window.scrollTo(0, 850));
await d.waitForTimeout(300);
await d.screenshot({ path: "tests/artifacts/detail-review-desktop-mid.png" });
await d.evaluate(() => window.scrollTo(0, 1700));
await d.waitForTimeout(300);
await d.screenshot({ path: "tests/artifacts/detail-review-desktop-bottom.png" });
await d.close();

const m = await browser.newPage({ viewport: { width: 360, height: 800 } });
await m.goto(`${BASE}/projects/ai-incident-analyzer/`, { waitUntil: "load" });
await m.waitForTimeout(900);
await m.screenshot({ path: "tests/artifacts/detail-review-mobile-top.png" });
await m.evaluate(() => window.scrollTo(0, 900));
await m.waitForTimeout(300);
await m.screenshot({ path: "tests/artifacts/detail-review-mobile-mid.png" });
await m.close();

await browser.close();
console.log("done");
