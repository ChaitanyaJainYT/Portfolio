#!/usr/bin/env node
/**
 * Lighthouse gate (plan §0 budgets / §20 Phase 9): runs Lighthouse mobile
 * AND desktop against the static export and fails when the mobile scores
 * drop below §0: Performance ≥90, Accessibility ≥95, Best Practices ≥95,
 * SEO ≥95. Desktop uses the same floors (report + artifacts either way).
 *
 * Browser: Playwright's bundled Chromium via chrome-launcher (CHROME_PATH
 * env overrides). Full LHR JSON lands in tests/artifacts/ for auditing.
 *
 *   npm run build && npm run preview:pages   (base path env as usual)
 *   BASE_URL=http://localhost:4173/Portfolio node scripts/lighthouse.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const lighthouse = require("lighthouse").default ?? require("lighthouse");
const chromeLauncher = require("chrome-launcher");

const BASE = (process.env.BASE_URL ?? "http://localhost:4173").replace(/\/$/, "");
const URL = `${BASE}/`;
const OUT = join(process.cwd(), "tests", "artifacts");

const BUDGETS = {
  performance: 90,
  accessibility: 95,
  "best-practices": 95,
  seo: 95,
};

const desktopConfig = {
  extends: "lighthouse:default",
  settings: {
    formFactor: "desktop",
    screenEmulation: {
      mobile: false,
      width: 1350,
      height: 940,
      deviceScaleFactor: 1,
      disabled: false,
    },
    throttling: {
      rttMs: 40,
      throughputKbps: 10240,
      cpuSlowdownMultiplier: 1,
      requestLatencyMs: 0,
      downloadThroughputKbps: 0,
    },
  },
};

/* Prefer Playwright's Chromium (always present here); CHROME_PATH wins. */
let chromePath = process.env.CHROME_PATH;
if (!chromePath) {
  try {
    const { chromium } = await import("playwright");
    chromePath = chromium.executablePath();
  } catch {
    /* chrome-launcher falls back to system Chrome/Edge discovery */
  }
}

await mkdir(OUT, { recursive: true });

const chrome = await chromeLauncher.launch({
  chromePath,
  chromeFlags: ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage"],
});

let failed = 0;
const check = (cond, label) => {
  console.log(`  ${cond ? "✓" : "✗"} ${label}`);
  if (!cond) failed++;
};

try {
  for (const [mode, config] of [
    ["mobile", undefined],
    ["desktop", desktopConfig],
  ]) {
    console.log(`\nLighthouse ${mode} — ${URL}`);
    /* Warm-up runs for mobile (discarded): the first Lighthouse passes in a
       fresh Chrome pay a one-off TBT "monster" that shrinks run over run
       (perf 57 → 76 → 92 across three consecutive runs in one Chrome — see
       D22 forensics). Desktop runs after mobile in the same instance and
       never shows it. WARMUP_PASSES throwaway runs put the measured run on
       the same warm footing as every subsequent run. */
    if (mode === "mobile") {
      const warmups = Number(process.env.LH_WARMUP_PASSES ?? 2);
      for (let w = 1; w <= warmups; w++) {
        console.log(`  warm-up pass ${w}/${warmups} (discarded) — cold-run TBT monster`);
        await lighthouse(
          URL,
          { port: chrome.port, output: "json", onlyCategories: ["performance"], logLevel: "error" },
          config,
        );
      }
    }
    const result = await lighthouse(
      URL,
      {
        port: chrome.port,
        output: "json",
        onlyCategories: Object.keys(BUDGETS),
        logLevel: "error",
      },
      config,
    );
    const lhr = result.lhr;
    await writeFile(join(OUT, `lighthouse-${mode}.json`), JSON.stringify(lhr, null, 2));

    if (lhr.runtimeError) {
      check(false, `${mode}: runtime error — ${lhr.runtimeError.message}`);
      continue;
    }

    for (const [id, min] of Object.entries(BUDGETS)) {
      const score = Math.round((lhr.categories[id]?.score ?? 0) * 100);
      check(score >= min, `${mode} ${id}: ${score} ≥ ${min}`);
    }

    const perf = lhr.categories.performance;
    const fcp = lhr.audits["first-contentful-paint"]?.displayValue;
    const lcp = lhr.audits["largest-contentful-paint"]?.displayValue;
    const cls = lhr.audits["cumulative-layout-shift"]?.displayValue;
    const tbt = lhr.audits["total-blocking-time"]?.displayValue;
    console.log(`    perf details: FCP ${fcp} · LCP ${lcp} · CLS ${cls} · TBT ${tbt} (score ${Math.round((perf?.score ?? 0) * 100)})`);
  }
} finally {
  await chrome.kill();
}

if (failed > 0) {
  console.log(`\n✗ lighthouse: ${failed} budget(s) missed — see tests/artifacts/lighthouse-*.json`);
  process.exit(1);
}
console.log("\n✓ lighthouse budgets met (mobile + desktop)");
