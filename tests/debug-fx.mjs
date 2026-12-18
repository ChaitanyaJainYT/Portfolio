import { chromium } from "playwright";

/**
 * Phase 8 extras gate (plan §13/§20: "extras are all individually disableable"):
 *  - navbar sound toggle: default OFF, persists in localStorage, survives reload
 *  - cursor glow: renders on fine pointers, follows the pointer, dies when
 *    the pref is off, and is CSS-hidden under prefers-reduced-motion
 *  - page transitions: .page-enter fades on nav; `data-fx-transitions="off"`
 *    disables it
 *  - Konami code → rainbow theme + toast, auto-reverts, never persisted;
 *    disabled wholesale by the `eggs` pref
 *  - console greeting (recruiter easter egg) on load
 *  - custom 404 with blinking INSERT COIN
 *  - palette Settings group exposes all four toggles
 *
 *   BASE_URL=http://localhost:4173 node tests/debug-fx.mjs
 */

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const b = await chromium.launch();

let failed = 0;
const check = (cond, label) => {
  console.log(`  ${cond ? "✓" : "✗"} ${label}`);
  if (!cond) failed++;
};

const errors = [];
const watch = (page) => {
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
};

const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
watch(p);

const dialog = () => p.locator('[role="dialog"][aria-label="Command palette"]');
const openPalette = async () => {
  await p.keyboard.press("ControlOrMeta+K");
  await dialog().waitFor({ state: "visible", timeout: 5000 });
};
const toggleViaPalette = async (label) => {
  await openPalette();
  await p.locator(`[role="option"]:has-text("${label}")`).first().click();
  await p.waitForTimeout(250);
};

await p.goto(BASE + "/", { waitUntil: "load" });
await p.waitForTimeout(2500); // hydrate

/* 1 — sound toggle: default OFF, flips, persists across reload */
const soundBtn = p.locator('header button[aria-label^="Sound"]');
check((await soundBtn.count()) === 1, "navbar has a sound toggle");
let soundLabel = await soundBtn.getAttribute("aria-label");
check(soundLabel?.startsWith("Sound off"), `default is OFF (${soundLabel})`);
await soundBtn.click();
await p.waitForTimeout(150);
soundLabel = await soundBtn.getAttribute("aria-label");
check(soundLabel?.startsWith("Sound on"), `click turns it ON (${soundLabel})`);
check(
  (await soundBtn.getAttribute("aria-pressed")) === "true",
  "aria-pressed reflects the state",
);
const fxRaw = await p.evaluate(() => localStorage.getItem("arcade-fx"));
check((fxRaw ?? "").includes('"sound":true'), `persisted (${fxRaw})`);
await p.reload({ waitUntil: "load" });
await p.waitForTimeout(2000);
soundLabel = await p.locator('header button[aria-label^="Sound"]').getAttribute("aria-label");
check(soundLabel?.startsWith("Sound on"), `still ON after reload (${soundLabel})`);
await p.locator('header button[aria-label^="Sound"]').click(); // back to OFF
await p.waitForTimeout(150);

/* 2 — cursor glow: present, follows the pointer */
let glow = p.locator('[data-testid="cursor-glow"]');
check((await glow.count()) === 1, "cursor glow renders (fine pointer, default ON)");
const before = await glow.getAttribute("style");
await p.mouse.move(640, 400);
await p.waitForTimeout(200);
const after = await glow.getAttribute("style");
check(
  before !== after && (after ?? "").includes("translate3d"),
  `glow tracks the pointer (${(after ?? "").slice(0, 60)}…)`,
);

/* 3 — Settings group: all four toggles exposed in the palette */
await openPalette();
const settingsText = await p.locator('[role="group"][aria-labelledby]').allTextContents();
const joined = settingsText.join("|");
for (const label of ["Sound:", "Cursor glow:", "Page transitions:", "Easter eggs:"]) {
  check(joined.includes(label), `palette Settings exposes "${label}"`);
}
await p.keyboard.press("Escape");
await p.waitForTimeout(200);

/* 4 — cursor pref: OFF removes the glow, ON restores it */
await toggleViaPalette("Cursor glow:");
check((await p.locator('[data-testid="cursor-glow"]').count()) === 0, "Cursor glow: OFF removes the element");
await toggleViaPalette("Cursor glow:");
check((await p.locator('[data-testid="cursor-glow"]').count()) === 1, "Cursor glow: ON restores it");

/* 5 — page transitions: fade on nav, pref disables it */
const enterBefore = await p.evaluate(() => {
  const el = document.querySelector(".page-enter");
  return el ? getComputedStyle(el).animationName : null;
});
check(enterBefore === "page-enter", `.page-enter fade active (${enterBefore})`);
await toggleViaPalette("Page transitions:");
const fxAttr = await p.evaluate(() => document.documentElement.dataset.fxTransitions);
check(fxAttr === "off", "Page transitions: OFF sets data-fx-transitions=off");
const enterOff = await p.evaluate(() => {
  const el = document.querySelector(".page-enter");
  return el ? getComputedStyle(el).animationName : null;
});
check(enterOff === "none", `.page-enter animation disabled (${enterOff})`);
// navigate: the wrapper still exists and stays unanimated
await p.locator('nav[aria-label="Primary"] a').nth(1).click();
await p.waitForURL(/\/projects\//, { timeout: 10000 });
await p.waitForTimeout(800);
const afterNav = await p.evaluate(() => {
  const el = document.querySelector(".page-enter");
  return el ? getComputedStyle(el).animationName : null;
});
check(afterNav === "none", `after nav, fade still disabled (${afterNav})`);
await toggleViaPalette("Page transitions:"); // restore
check(
  (await p.evaluate(() => document.documentElement.dataset.fxTransitions)) === undefined,
  "Page transitions: ON clears the attribute",
);

/* 6 — Konami: rainbow theme + toast, then auto-revert */
await p.goto(BASE + "/", { waitUntil: "load" });
await p.waitForTimeout(2000);
const theme0 = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
for (const k of ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"]) {
  await p.keyboard.press(k);
}
await p.waitForTimeout(400);
const theme1 = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
const toast1 = await p.locator(".fx-toast").textContent();
check(theme1 === "rainbow", `Konami switches to rainbow (${theme0} → ${theme1})`);
check((toast1 ?? "").includes("Cheat code activated"), `toast shows (${JSON.stringify(toast1)})`);
const persisted = await p.evaluate(() => localStorage.getItem("arcade-theme"));
check(persisted !== "rainbow", `rainbow NOT persisted to arcade-theme (${persisted})`);
await p.waitForTimeout(12500); // CHEAT_MS = 12s
const theme2 = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
const toast2 = await p.locator(".fx-toast").textContent();
check(theme2 === theme0, `theme auto-reverts after 12s (${theme2})`);
check((toast2 ?? "") === "", "toast clears after the revert");

/* 7 — eggs pref off → Konami does nothing */
await toggleViaPalette("Easter eggs:");
for (const k of ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"]) {
  await p.keyboard.press(k);
}
await p.waitForTimeout(400);
const theme3 = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
check(theme3 !== "rainbow", `eggs OFF: Konami inert (${theme3})`);
await toggleViaPalette("Easter eggs:"); // restore

/* 8 — console greeting (fresh load with a listener from the start) */
const g = await b.newPage({ viewport: { width: 1280, height: 900 } });
watch(g);
const logs = [];
g.on("console", (m) => logs.push(m.text()));
await g.goto(BASE + "/", { waitUntil: "load" });
await g.waitForTimeout(2500);
check(
  logs.some((t) => t.includes("ARCADE SYSTEM")),
  "console greeting prints on load (eggs ON)",
);

/* 9 — custom 404 with blinking INSERT COIN */
const nf = await b.newPage({ viewport: { width: 1280, height: 900 } });
watch(nf);
await nf.goto(BASE + "/404.html", { waitUntil: "load" });
await nf.waitForTimeout(1000);
const nfText = await nf.locator("body").textContent();
check((nfText ?? "").includes("INSERT COIN"), "404 shows blinking INSERT COIN");
check((nfText ?? "").includes("404"), "404 shows the error code");
const blink = await nf.evaluate(() => getComputedStyle(document.querySelector(".insert-coin")).animationName);
check(blink === "insert-coin-blink", `blink animation applied (${blink})`);
await nf.close();

/* 10 — reduced motion: glow hidden, fade collapsed (CSS-only, D18) */
const r = await b.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
watch(r);
await r.goto(BASE + "/", { waitUntil: "load" });
await r.waitForTimeout(2500);
const rm = await r.evaluate(() => {
  const glowEl = document.querySelector('[data-testid="cursor-glow"]');
  const enter = document.querySelector(".page-enter");
  return {
    glowDisplay: glowEl ? getComputedStyle(glowEl).display : "absent",
    enterDuration: enter ? getComputedStyle(enter).animationDuration : null,
  };
});
check(rm.glowDisplay === "none", `reduced motion: glow hidden (${rm.glowDisplay})`);
const dur = rm.enterDuration ? Number.parseFloat(rm.enterDuration) : NaN;
check(
  Number.isFinite(dur) && dur <= 0.001,
  `reduced motion: page fade collapsed (${rm.enterDuration})`,
);
await r.close();

/* 11 — clean console */
const noise = errors.filter((e) => !e.includes("favicon") && !e.includes("Download the React DevTools"));
check(noise.length === 0, `console clean (${noise.slice(0, 2).join(" | ") || "no errors"})`);

await b.close();

if (failed > 0) {
  console.log(`\n✘ ${failed} check(s) failed`);
  process.exit(1);
}
console.log("\n✔ phase 8 extras check passed");
