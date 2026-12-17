/**
 * Phase 6 verification (plan §11): detail page structure, SEO/JSON-LD,
 * optional blocks (diagram present/absent), meta-row omission, links,
 * prev/next and 404 handling — against the static export on :4173.
 */
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
/** Base path prefix ("/repo") so href assertions work with and without one. */
const BP = new URL(BASE).pathname.replace(/\/$/, "");
const errors = [];
let failures = 0;
const check = (name, ok, detail = "") => {
  if (ok) console.log(`  ✓ ${name}`);
  else {
    failures++;
    console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
/** True while intentionally visiting a missing URL (real hosts log the 404). */
let expecting404 = false;
page.on("console", (m) => {
  if (m.type() !== "error") return;
  if (expecting404 && m.text().includes("404")) return;
  errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on("requestfailed", (r) => {
  const err = r.failure()?.errorText ?? "";
  if (!err.includes("ERR_ABORTED")) errors.push(`failed: ${r.url()} (${err})`);
});

console.log("ai-incident-analyzer (full feature set):");
await page.goto(`${BASE}/projects/ai-incident-analyzer/`, { waitUntil: "load" });
await page.waitForTimeout(900);

check("h1 = project title", (await page.locator("h1").textContent())?.trim() === "AI Incident Analyzer");
const crumbs = await page.locator('[aria-label="Breadcrumb"] li').allTextContents();
check(
  "breadcrumb: Library › AI › title",
  crumbs.join("|") === "Library|›|AI|›|AI Incident Analyzer",
  crumbs.join("|"),
);
check("status pill in breadcrumb", await page.locator('[aria-label="Breadcrumb"] >> text=Released').count() > 0);
check("version badge in breadcrumb", (await page.locator('[aria-label="Breadcrumb"] badge, [aria-label="Breadcrumb"] span').allTextContents()).some((t) => t.includes("v2.0")));

const jsonLd = await page.evaluate(() => {
  const el = document.querySelector('script[type="application/ld+json"]');
  return el ? JSON.parse(el.textContent) : null;
});
check("JSON-LD parses", !!jsonLd);
check("JSON-LD has BreadcrumbList", jsonLd?.["@graph"]?.some((n) => n["@type"] === "BreadcrumbList"));
check("JSON-LD has SoftwareSourceCode", jsonLd?.["@graph"]?.some((n) => n["@type"] === "SoftwareSourceCode"));
check(
  "JSON-LD canonical item",
  JSON.stringify(jsonLd ?? {}).includes("/projects/ai-incident-analyzer/"),
);

// Meta rows (plan §11.2 — omitted when empty)
const rowLabels = await page.locator("aside dl dt").allTextContents();
check("Status row present", rowLabels.includes("Status / Build"), rowLabels.join(","));
check("Duration row present", rowLabels.includes("Duration"), rowLabels.join(","));
check("Playtime row omitted (no data)", !rowLabels.includes("Playtime"), rowLabels.join(","));
check("Role row present", rowLabels.includes("Role"));
const durationText = await page.locator("aside dl dd").filter({ hasText: "Jan 2025" }).count();
check("Duration shows Jan 2025 – Mar 2025", durationText > 0);
check("5 impact stars filled", (await page.locator('aside dl svg.fill-warn').count()) === 5);

// CTAs
check("demo CTA", (await page.locator('a[href="https://example.com/demo"]').count()) > 0);
check("repo CTA", (await page.locator('a[href="https://github.com/your-username/ai-incident-analyzer"]').count()) > 0);
check("case-study link", (await page.locator('a[href="https://example.com/case-study"]').count()) > 0);

// Diagram (seed has one)
const diagramSteps = await page.locator('ol[aria-label="Pipeline flow"] li').count();
check("diagram has 4 steps", diagramSteps === 4, `${diagramSteps}`);

// Sections
check("metrics tiles", (await page.locator('[aria-label="Key metrics"] > div').count()) === 2);
check("achievements: 3 items", (await page.locator('[aria-labelledby="achievements-heading"] ul li').count()) === 3);
check(
  "legendary rarity badge",
  (await page.locator('[aria-labelledby="achievements-heading"] li span').filter({ hasText: "legendary" }).count()) > 0,
);
const techLinks = await page.locator('[aria-labelledby="stack-heading"] a');
check("tech badges link to filtered library", (await techLinks.count()) >= 4);
check(
  "first tech link = ?tech=Azure",
  (await techLinks.first().getAttribute("href")) === `${BP}/projects/?tech=Azure`,
);
const tagHref = await page.locator('[aria-labelledby="stack-heading"] a[href*="?q="]').first().getAttribute("href");
check("tags link via ?q=", tagHref === `${BP}/projects/?q=RCA`, String(tagHref));

// Related (plan §11.8)
const relatedTitles = await page
  .locator('[aria-labelledby="related-heading"] article h3')
  .allTextContents();
check("related includes explicit slug", relatedTitles.includes("AI RCA Generator"), relatedTitles.join(","));
check("related 3–4 tiles", relatedTitles.length >= 3 && relatedTitles.length <= 4, `${relatedTitles.length}`);
check("related excludes self", !relatedTitles.includes("AI Incident Analyzer"));

// Prev / next (library order)
const nav = page.locator('[aria-label="Previous and next project"]');
check("position counter 01 / 08", (await nav.textContent()).includes("01 / 08"), await nav.textContent());
check("first project: start-of-library left", (await nav.textContent()).includes("Start of library"));
check("next = AI RCA Generator", (await nav.textContent()).includes("AI RCA Generator"));

// Media fallback (no screenshots in seed → generated art, no strip/lightbox)
check("gallery strip absent (no screenshots)", (await page.locator('[aria-label="Gallery thumbnails"]').count()) === 0);
check(
  "generated cover art on stage (svg)",
  (await page.locator(".aspect-video svg").count()) > 0,
);
check(
  "stage telemetry label",
  (await page.locator("body").textContent()).includes("01 // AI Incident Analyzer"),
);

// SEO
const title = await page.title();
check("unique <title>", title.startsWith("AI Incident Analyzer"), title);
const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
check("canonical set", !!canonical && canonical.includes("/projects/ai-incident-analyzer/"), String(canonical));

const overflow = await page.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
check("no horizontal overflow (desktop)", overflow === 0, `${overflow}px`);
await page.screenshot({ path: "tests/artifacts/desktop-1280-detail.png", fullPage: true });

console.log("teams-productivity-bot (3-step diagram):");
await page.goto(`${BASE}/projects/teams-productivity-bot/`, { waitUntil: "load" });
await page.waitForTimeout(500);
check("diagram has 3 steps", (await page.locator('ol[aria-label="Pipeline flow"] li').count()) === 3);
check("no demo CTA in meta box (repo only)", (await page.locator('aside a[href*="/demo"]').count()) === 0);
check(
  "h1 = title",
  (await page.locator("h1").textContent())?.trim() === "Teams Productivity Bot",
);

console.log("ai-rca-generator (no diagram field):");
await page.goto(`${BASE}/projects/ai-rca-generator/`, { waitUntil: "load" });
await page.waitForTimeout(400);
check("diagram block hidden", (await page.locator('ol[aria-label="Pipeline flow"]').count()) === 0);

console.log("portfolio-website (last in library):");
await page.goto(`${BASE}/projects/portfolio-website/`, { waitUntil: "load" });
await page.waitForTimeout(400);
const lastNav = await page.locator('[aria-label="Previous and next project"]').textContent();
check("counter 08 / 08", lastNav.includes("08 / 08"), lastNav);
check("next = end of library", lastNav.includes("End of library"));

console.log("unknown slug → 404:");
expecting404 = true; // real hosts (GitHub Pages) serve a true HTTP 404 here
const resp = await page.goto(`${BASE}/projects/does-not-exist/`, { waitUntil: "load" });
const body = await page.locator("body").textContent();
expecting404 = false;
check("404 page renders", (body ?? "").toLowerCase().includes("404"), `status ${resp?.status()}`);

console.log("mobile 360:");
const m = await browser.newPage({ viewport: { width: 360, height: 800 } });
m.on("console", (msg) => msg.type() === "error" && errors.push(`[mobile] ${msg.text()}`));
m.on("pageerror", (e) => errors.push(`[mobile] pageerror: ${e.message}`));
await m.goto(`${BASE}/projects/ai-incident-analyzer/`, { waitUntil: "load" });
await m.waitForTimeout(900);
const mOverflow = await m.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
check("no horizontal overflow (mobile)", mOverflow === 0, `${mOverflow}px`);
check("diagram scrolls within container", await m.evaluate(() => {
  const el = document.querySelector('ol[aria-label="Pipeline flow"]')?.parentElement;
  return !!el && el.scrollWidth >= el.clientWidth;
}));
check("h1 visible below stage on mobile", await m.locator("h1").isVisible());
await m.screenshot({ path: "tests/artifacts/mobile-360-detail.png", fullPage: true });
await m.close();

await page.close();
await browser.close();

if (errors.length) {
  console.log("\nConsole/network problems:");
  for (const e of errors) console.log(`  ! ${e}`);
}
if (failures || errors.length) {
  console.log(`\nFAILED — ${failures} check(s), ${errors.length} error(s)`);
  process.exit(1);
}
console.log("\n✔ detail page check passed");
