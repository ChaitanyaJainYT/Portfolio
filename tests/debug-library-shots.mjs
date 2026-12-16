/** Viewport (non-fullPage) screenshots of the library for visual review. */
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4173";

const browser = await chromium.launch();

// Desktop top (toolbar + first rows, no sticky artifact)
const d = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await d.goto(`${BASE}/projects/`, { waitUntil: "load" });
await d.waitForTimeout(1000);
await d.screenshot({ path: "tests/artifacts/phase5-review-desktop-top.png" });
await d.evaluate(() => window.scrollTo(0, 900));
await d.waitForTimeout(300);
await d.screenshot({ path: "tests/artifacts/phase5-review-desktop-mid.png" });
await d.close();

// Mobile top + sheet open
const m = await browser.newPage({ viewport: { width: 360, height: 800 } });
await m.goto(`${BASE}/projects/`, { waitUntil: "load" });
await m.waitForTimeout(1000);
await m.screenshot({ path: "tests/artifacts/phase5-review-mobile-top.png" });
await m.getByRole("button", { name: /Filters/ }).click();
await m.waitForTimeout(400);
await m.screenshot({ path: "tests/artifacts/phase5-review-mobile-sheet.png" });
await m.close();

await browser.close();
console.log("done");
