import { chromium } from "playwright";
import { readFileSync } from "node:fs";

/**
 * Phase 7 functional gate — /about/ (plan §12, §9.4–9.8) + home sections.
 * Asserts content-driven structure (counts come from /content JSON, never
 * hardcoded), tab/accordion behaviour, and a clean console on both pages.
 *
 *   BASE_URL=http://localhost:4173 node tests/debug-about.mjs
 */

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
/* Base path (e.g. /Portfolio) — root-absolute hrefs include it. */
const ROOT = new URL(BASE).pathname.replace(/\/$/, "");
const read = (f) => JSON.parse(readFileSync(`content/${f}.json`, "utf8"));
const profile = read("profile");
const timeline = read("timeline");
const skills = read("skills");
const achievements = read("achievements");
const unlocked = achievements.items.filter((a) => a.unlocked).length;

let failed = 0;
const check = (cond, label) => {
  console.log(`  ${cond ? "✓" : "✗"} ${label}`);
  if (!cond) failed++;
};

const b = await chromium.launch();

async function open(path, width = 1280) {
  const p = await b.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
  p.on("pageerror", (e) => errors.push(`pageerror: ${e.message.slice(0, 160)}`));
  await p.goto(BASE + path, { waitUntil: "load" });
  await p.waitForTimeout(700);
  return { p, errors };
}

/* ------------------------------------------------------------------ */
console.log("/about/ — profile header & sections");
{
  const { p, errors } = await open("/about/");

  const h1 = p.locator("h1");
  check((await h1.count()) === 1, "exactly one h1");
  check((await h1.first().innerText()).trim() === profile.handle, `h1 = handle (${profile.handle})`);
  check(await p.getByText("Profile online").isVisible(), "telemetry rail shows Profile online");

  const quad = await p.locator("dl dt").allInnerTexts();
  const quadLower = quad.map((t) => t.toLowerCase());
  check(
    ["rank", "quests", "playtime", "mana / repo"].every((l) => quadLower.includes(l)),
    `HUD quad labels present (${quad.join(", ")})`,
  );

  const resume = p.locator('a[download][href*="resume"]');
  check((await resume.count()) >= 1, "resume download link(s) present");
  const resumeHref = (await resume.first().getAttribute("href")) ?? "";
  check(resumeHref.endsWith(profile.resume), `resume href ends with ${profile.resume}`);

  const slots = await p.getByText(/^Slot \d{2} ·/).count();
  check(slots === (profile.loadout?.length ?? 0), `loadout slots = ${profile.loadout?.length}`);

  const toggles = p.locator('button[aria-expanded][aria-controls]');
  check((await toggles.count()) === skills.groups.length, `skill group toggles = ${skills.groups.length}`);
  check(await p.getByText(skills.groups[0].name).first().isVisible(), "first skill group header visible");
  // Desktop: group bodies stay expanded regardless of accordion state.
  const closedBodyDisplay = await p.evaluate(() => {
    const btn = document.querySelector('button[aria-expanded="false"][aria-controls]');
    const body = btn && document.getElementById(btn.getAttribute("aria-controls"));
    return body ? getComputedStyle(body).display : "missing";
  });
  check(closedBodyDisplay === "block", "desktop: closed accordion body still displayed (md:block)");

  const quests = p.locator("#timeline ol > li");
  check((await quests.count()) === timeline.items.length, `quest log items = ${timeline.items.length}`);
  check(await p.getByText("In progress").first().isVisible(), "IN PROGRESS tag rendered");
  check(await p.getByText(/Loot & stack/i).first().isVisible(), "LOOT & STACK highlight rendered");

  const articleCount = await p.evaluate(() => {
    const list = [...document.querySelectorAll("ul")].find((u) => u.querySelector("article"));
    return list ? list.querySelectorAll("article").length : 0;
  });
  check(articleCount === achievements.items.length, `achievement cards = ${achievements.items.length}`);
  check(
    (await p.getByText(`${unlocked} of ${achievements.items.length} unlocked`).count()) >= 1,
    `trophy progress ${unlocked}/${achievements.items.length}`,
  );
  check(await p.getByText("Locked").first().isVisible(), "locked achievement shows Locked/progress");

  check((await p.locator("#contact").count()) === 1, "contact section present");
  check((await p.locator('#contact a[href^="mailto:"]').count()) >= 1, "mailto link present");
  check((await p.locator('[aria-label="Copy email to clipboard"]').count()) === 1, "copy-email button present");
  check((await p.locator("#contact form").count()) === 0, "no form (endpoint unset → mailto fallback)");
  check(await p.getByText("Transmit ping").isVisible(), "fallback transmit CTA rendered");
  for (const s of profile.socials) {
    check((await p.locator(`#contact a[href="${s.url}"]`).count()) === 1, `social link: ${s.type}`);
  }

  check(errors.length === 0, `clean console ${errors.length ? `→ ${errors.join(" | ")}` : ""}`);
  await p.close();
}

/* ------------------------------------------------------------------ */
console.log("/about/ @360 — skill tree accordion");
{
  const { p, errors } = await open("/about/", 360);

  const toggles = p.locator('button[aria-expanded][aria-controls]');
  const n = await toggles.count();
  check((await toggles.nth(0).getAttribute("aria-expanded")) === "true", "first group open by default");
  let othersClosed = true;
  for (let i = 1; i < n; i++) {
    if ((await toggles.nth(i).getAttribute("aria-expanded")) === "true") othersClosed = false;
  }
  check(othersClosed, "other groups collapsed by default");

  await toggles.nth(1).click();
  await p.waitForTimeout(150);
  check((await toggles.nth(1).getAttribute("aria-expanded")) === "true", "tapping group 2 expands it");
  check((await toggles.nth(0).getAttribute("aria-expanded")) === "true", "group 1 stays open (multi-open)");
  const bodyVisible = await p.evaluate(() => {
    const btn = document.querySelectorAll('button[aria-expanded][aria-controls]')[1];
    const body = btn && document.getElementById(btn.getAttribute("aria-controls"));
    return body ? getComputedStyle(body).display !== "none" : false;
  });
  check(bodyVisible, "expanded body visible on mobile");

  await toggles.nth(1).click();
  await p.waitForTimeout(150);
  check((await toggles.nth(1).getAttribute("aria-expanded")) === "false", "tapping again collapses it");

  check(errors.length === 0, `clean console ${errors.length ? `→ ${errors.join(" | ")}` : ""}`);
  await p.close();
}

/* ------------------------------------------------------------------ */
console.log("/ — phase 7 home sections");
{
  const { p, errors } = await open("/");

  check((await p.locator("h1").count()) === 1, "exactly one h1");

  // Skills & achievements tabs (only the active panel is mounted).
  const tabs = p.locator('#skills [role="tab"]');
  check((await tabs.count()) === 2, "two tabs (Skill Tree / Achievements)");
  const tabLabels = ((await tabs.nth(0).innerText()) + (await tabs.nth(1).innerText())).toLowerCase();
  check(tabLabels.includes("skill tree") && tabLabels.includes("achievements"), "tab labels present");
  let panel = p.locator('#skills [role="tabpanel"]');
  check((await panel.locator('button[aria-expanded]').count()) === skills.groups.length, "tree panel: skill groups mounted");
  await tabs.nth(1).click();
  await p.waitForTimeout(200);
  check((await tabs.nth(1).getAttribute("aria-selected")) === "true", "Achievements tab selects");
  panel = p.locator('#skills [role="tabpanel"]');
  check((await panel.locator("article").count()) === achievements.items.length, "trophies panel: achievement cards mounted");
  await tabs.nth(0).click();
  await p.waitForTimeout(200);
  panel = p.locator('#skills [role="tabpanel"]');
  check((await panel.locator('button[aria-expanded]').count()) === skills.groups.length, "switching back restores tree");

  const quests = p.locator("#timeline ol > li");
  check((await quests.count()) === timeline.items.length, `quest log items = ${timeline.items.length}`);

  check((await p.locator("#activity").count()) === 1, "activity feed present");
  check((await p.locator(`#activity a[href^="${ROOT}/projects/"]`).count()) >= 1, "activity items deep-link to projects");
  check(/ago/i.test(await p.locator("#activity").innerText()), "activity shows relative dates (…ago)");

  const bars = p.locator('#benchmarks [aria-label*="used in"]');
  const barCount = await bars.count();
  check(barCount >= 5 && barCount <= 8, `benchmark bars = ${barCount} (top 5–8 tech)`);
  const firstLabel = barCount ? await bars.first().getAttribute("aria-label") : "";
  check(/used in \d+ of \d+ projects/.test(firstLabel ?? ""), `bar label format: "${firstLabel}"`);

  check((await p.locator("#contact").count()) === 1, "contact section present");
  check((await p.locator('#contact a[href^="mailto:"]').count()) >= 1, "mailto link present");

  check(errors.length === 0, `clean console ${errors.length ? `→ ${errors.join(" | ")}` : ""}`);
  await p.close();
}

await b.close();

if (failed > 0) {
  console.log(`\n✘ ${failed} check(s) failed`);
  process.exit(1);
}
console.log("\n✔ phase 7 about/home check passed");
