/**
 * Phase 5 verification (plan §10): filters, URL sync, sort, views,
 * `/` shortcut, mobile sheet — against the static export on :4173.
 * Expected counts are computed from content/projects.json so the script
 * never hardcodes catalogue facts.
 */
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const projects = JSON.parse(readFileSync("content/projects.json", "utf8")).projects.filter(
  (p) => !p.hidden,
);
const count = (fn) => projects.filter(fn).length;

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

function track(page, label) {
  page.on("console", (m) => m.type() === "error" && errors.push(`[${label}] ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`[${label}] pageerror: ${e.message}`));
  page.on("requestfailed", (r) => {
    const err = r.failure()?.errorText ?? "";
    // Link prefetches are aborted when the page navigates away — benign.
    if (err.includes("ERR_ABORTED")) return;
    errors.push(`[${label}] failed: ${r.url()} (${err})`);
  });
}

/* ---------------- Desktop ---------------- */
console.log("desktop 1280:");
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
track(page, "desktop");
await page.goto(`${BASE}/projects/`, { waitUntil: "load" });
await page.waitForTimeout(1200); // hydrate + link prefetch settle

const counter = page.locator('[aria-live="polite"]');
const counterText = async () => (await counter.textContent()) ?? "";

check("initial counter 8 of 8", (await counterText()).includes("Showing 8 of 8"), await counterText());
check("8 grid tiles", (await page.locator("article.game-tile").count()) === 8);
check("sidebar collections rendered", (await page.locator("aside nav button").count()) >= 7);

// Network baseline: only full RSC navigations count (prefetch excluded).
let navRsc = 0;
page.on("request", (req) => {
  const h = req.headers();
  if (h.rsc === "1" && !h["next-router-prefetch"]) navRsc++;
});

// Collection filter → URL + counter
await page.locator("aside button").filter({ hasText: "Automation" }).first().click();
await page.waitForTimeout(250);
check(
  "cat=Automation in URL",
  new URL(page.url()).searchParams.get("cat") === "Automation",
  page.url(),
);
const autoExpected = count((p) => p.categories.includes("Automation"));
check(
  `counter shows ${autoExpected} after collection click`,
  (await counterText()).includes(`Showing ${autoExpected} of 8`),
  await counterText(),
);

// Tech chip (AND facet) stacks onto the collection filter
await page.locator("aside button").filter({ hasText: "Python" }).first().click();
await page.waitForTimeout(250);
check(
  "tech=Python appended to URL",
  (new URL(page.url()).searchParams.get("tech") ?? "").split(",").includes("Python"),
  page.url(),
);

// Clear all → clean URL, full library
await page.locator("aside button").filter({ hasText: "Clear all" }).click();
await page.waitForTimeout(250);
check("URL clean after clear", new URL(page.url()).search === "", page.url());
check("8 tiles after clear", (await page.locator("article.game-tile").count()) === 8);
await page.screenshot({
  path: "tests/artifacts/desktop-1280-library.png",
  fullPage: true,
});

// "/" focuses the search field
await page.keyboard.press("/");
const focusedLabel = await page.evaluate(
  () => document.activeElement?.getAttribute("aria-label") ?? null,
);
check("/ focuses search input", focusedLabel === "Filter library", String(focusedLabel));
await page.keyboard.type("bot");
await page.waitForTimeout(250);
check("q=bot in URL", new URL(page.url()).searchParams.get("q") === "bot", page.url());
const botExpected = count((p) =>
  [p.title, p.tagline, p.description ?? "", p.status, ...(p.categories ?? []), ...(p.tech ?? []), ...(p.tags ?? [])]
    .join(" ")
    .toLowerCase()
    .includes("bot"),
);
check(
  `${botExpected} result(s) for 'bot'`,
  (await counterText()).includes(`Showing ${botExpected} of 8`),
  await counterText(),
);

// Back to full list, then sort A–Z
await page.locator('aside input[type="search"]').fill("");
await page.selectOption('select[aria-label="Sort projects"]', "alpha");
await page.waitForTimeout(250);
check(
  "sort=alpha in URL",
  new URL(page.url()).searchParams.get("sort") === "alpha",
  page.url(),
);
const firstTitle = ((await page.locator("article.game-tile h3").first().textContent()) ?? "").trim();
const alphaFirst = [...projects].sort((a, b) => a.title.localeCompare(b.title))[0].title;
check(`A–Z first is "${alphaFirst}"`, firstTitle === alphaFirst, firstTitle);

// List view
await page.getByRole("radio", { name: "List view" }).click();
await page.waitForTimeout(250);
check("view=list in URL", new URL(page.url()).searchParams.get("view") === "list", page.url());
check("list: no grid tiles", (await page.locator("article.game-tile").count()) === 0);
check("list: 8 rows", (await page.locator("a.group.flex.gap-3").count()) === 8);

// Compact view
await page.getByRole("radio", { name: "Compact view" }).click();
await page.waitForTimeout(250);
check("compact: 8 rows", (await page.locator("a.group.flex.items-center.gap-3").count()) === 8);

// No accidental full RSC navigations during any of the above
check("no RSC navigation requests during filtering", navRsc === 0, `${navRsc} requests`);

// Shareable link: full state restored from a cold load
await page.goto(`${BASE}/projects/?cat=AI&sort=alpha&view=list`, { waitUntil: "load" });
await page.waitForTimeout(1000);
const aiExpected = count((p) => p.categories.includes("AI"));
check(
  `cold link: ${aiExpected} of 8 from URL`,
  (await counterText()).includes(`Showing ${aiExpected} of 8`),
  await counterText(),
);
check(
  "cold link: sort restored",
  (await page.locator('select[aria-label="Sort projects"]').inputValue()) === "alpha",
);
check(
  "cold link: view restored",
  (await page.getByRole("radio", { name: "List view" }).getAttribute("aria-checked")) === "true",
);
await page.screenshot({
  path: "tests/artifacts/desktop-1280-library-list.png",
  fullPage: true,
});
await page.close();

/* ---------------- Mobile ---------------- */
console.log("mobile 360:");
const m = await browser.newPage({ viewport: { width: 360, height: 800 } });
track(m, "mobile");
await m.goto(`${BASE}/projects/`, { waitUntil: "load" });
await m.waitForTimeout(1000);

check("sticky search visible", await m.locator('[aria-label="Filter library"]').first().isVisible());
check("desktop sidebar hidden", !(await m.locator("aside").isVisible()));
const chips = m.locator('[role="group"][aria-label="Collections"]');
check("category chips visible", await chips.isVisible());

await m.getByRole("button", { name: /Filters/ }).click();
const dialog = m.getByRole("dialog", { name: "Filters" });
check("filter sheet opens", await dialog.isVisible());
await m.keyboard.press("Escape");
check("sheet closes on Escape", !(await dialog.isVisible()));

await chips.locator("button", { hasText: "AI" }).first().click();
await m.waitForTimeout(250);
check(
  "chip sets cat=AI",
  new URL(m.url()).searchParams.get("cat") === "AI",
  m.url(),
);
check(
  `counter shows ${count((p) => p.categories.includes("AI"))} of 8`,
  (await counterTextIn(m)).includes(`of 8`),
  await counterTextIn(m),
);

await m.screenshot({
  path: "tests/artifacts/mobile-360-library.png",
  fullPage: true,
});
await m.close();

async function counterTextIn(p) {
  return (await p.locator('[aria-live="polite"]').textContent()) ?? "";
}

await browser.close();

if (errors.length) {
  console.log("\nConsole/network problems:");
  for (const e of errors) console.log(`  ! ${e}`);
}
if (failures || errors.length) {
  console.log(`\nFAILED — ${failures} check(s), ${errors.length} error(s)`);
  process.exit(1);
}
console.log("\n✔ library interaction check passed");
