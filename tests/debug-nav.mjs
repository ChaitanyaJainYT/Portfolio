import { chromium } from "playwright";

/**
 * Nav underline gate: framer's `layoutId` handoff leaves an inline
 * `opacity: 1` on any underline span that ever lost the underline (it is
 * never cleaned up), which beat the Tailwind `opacity-0` class — inactive
 * tabs kept a stuck underline after the first navigation. The
 * `.nav-underline` rules in globals.css pin visibility to `aria-current`;
 * this test clicks through every tab and asserts (a) only the active
 * underline is visible afterwards and (b) the slide still animates
 * (transform interpolates during the transition).
 *
 *   BASE_URL=http://localhost:4173 node tests/debug-nav.mjs
 */

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });

let failed = 0;
const check = (cond, label) => {
  console.log(`  ${cond ? "✓" : "✗"} ${label}`);
  if (!cond) failed++;
};

const snap = () =>
  p.evaluate(() =>
    [...document.querySelectorAll('nav[aria-label="Primary"] a')].map((a) => {
      const u = a.querySelector("span");
      return {
        t: a.textContent.trim(),
        cur: a.hasAttribute("aria-current"),
        op: u ? Number(getComputedStyle(u).opacity) : null,
      };
    }),
  );

const onlyActiveVisible = (links) =>
  links.every((l) => (l.cur ? l.op === 1 : l.op === 0));

await p.goto(BASE + "/", { waitUntil: "load" });
await p.waitForTimeout(2500);

const links = p.locator('nav[aria-label="Primary"] a');
const n = await links.count();
check(n >= 3, `nav has ${n} tabs`);

// Slide check: after clicking Library, the active underline's transform
// must pass through intermediate values (spring from the old position).
await links.nth(1).click();
const samples = [];
for (let i = 0; i < 5; i++) {
  samples.push(
    await p.evaluate(() => {
      const u = document.querySelector(
        'nav[aria-label="Primary"] a[aria-current="page"] span',
      );
      return u ? u.style.transform || "" : null;
    }),
  );
  await p.waitForTimeout(80);
}
const distinct = new Set(samples.filter((s) => s && s !== "none"));
check(distinct.size >= 2, `underline slide interpolates (${distinct.size} distinct transforms)`);

await p.waitForTimeout(800);
check(onlyActiveVisible(await snap()), "after Library: only its underline visible");

for (let i = 2; i < n; i++) {
  await links.nth(i).click();
  await p.waitForTimeout(900);
  const state = await snap();
  const active = state.find((l) => l.cur);
  check(
    onlyActiveVisible(state),
    `after ${active?.t ?? `tab ${i}`}: only its underline visible (others: ${state
      .filter((l) => !l.cur)
      .map((l) => `${l.t}=${l.op}`)
      .join(", ")})`,
  );
}

await b.close();

if (failed > 0) {
  console.log(`\n✘ ${failed} check(s) failed`);
  process.exit(1);
}
console.log("\n✔ nav underline check passed");
