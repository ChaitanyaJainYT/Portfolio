#!/usr/bin/env node
/**
 * Accessibility gate (plan §15 / §20 Phase 9): axe-core on every route
 * type — Home, Library, Detail, About, 404. Fails (exit 1) on any
 * serious/critical violation; moderate/minor are printed for awareness.
 *
 *   BASE_URL=http://localhost:4173/Portfolio node tests/debug-a11y.mjs
 */
import { chromium } from "playwright";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const AXE_PATH = require.resolve("axe-core/axe.min.js");

const BASE = (process.env.BASE_URL ?? "http://localhost:4173").replace(/\/$/, "");
const ROUTES = [
  ["/", "home"],
  ["/projects/", "library"],
  ["/projects/counts-crypt/", "detail"],
  ["/about/", "about"],
  ["/404.html", "404"],
];

const browser = await chromium.launch();
let failed = 0;

const check = (cond, label) => {
  console.log(`  ${cond ? "✓" : "✗"} ${label}`);
  if (!cond) failed++;
};

for (const [route, name] of ROUTES) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(BASE + route, { waitUntil: "load" });
  await page.waitForTimeout(600); // let hydration/fade settle
  await page.addScriptTag({ path: AXE_PATH });

  const violations = await page.evaluate(async () => {
    const results = await window.axe.run(document, { resultTypes: ["violations"] });
    return results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.length,
      target: v.nodes[0]?.target?.join(" ") ?? "",
    }));
  });

  const blocking = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  const softer = violations.filter((v) => v.impact !== "serious" && v.impact !== "critical");

  console.log(`\n[${name}] ${route} — ${violations.length} violation group(s)`);
  for (const v of violations)
    console.log(`    ${v.impact?.padEnd(9)} ${v.id} (${v.nodes}×) — ${v.target.slice(0, 90)}`);

  check(blocking.length === 0, `${name}: no serious/critical axe violations`);
  if (softer.length > 0)
    console.log(`    ℹ ${softer.length} non-blocking group(s): ${softer.map((v) => v.id).join(", ")}`);

  await page.close();
}

await browser.close();

if (failed > 0) {
  console.log(`\n✗ ${failed} a11y check(s) failed`);
  process.exit(1);
}
console.log("\n✓ axe check passed — no serious/critical violations");
