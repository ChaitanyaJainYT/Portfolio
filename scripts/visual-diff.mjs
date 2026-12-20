#!/usr/bin/env node
/**
 * Visual regression vs the Stitch mockups (BUILD_PLAN row 9):
 * screenshot each route at 1280px (the reference width used throughout
 * review) and compose it side-by-side with its `screen.png` for eyeballing.
 * Artifacts land in tests/artifacts/visual/ (gitignored review material).
 *
 *   BASE_URL=http://localhost:4173/Portfolio node scripts/visual-diff.mjs
 */
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const BASE = (process.env.BASE_URL ?? "http://localhost:4173").replace(/\/$/, "");
const OUT = join(process.cwd(), "tests", "artifacts", "visual");
const REF = join(process.cwd(), "stitch_project_arcade_portfolio_launcher");
const SIDE_W = 700; // each panel's width in the composite

const ROUTES = [
  { name: "home", path: "/", ref: "project_arcade_store_home/screen.png" },
  { name: "library", path: "/projects/", ref: "project_arcade_game_library/screen.png" },
  { name: "detail", path: "/projects/counts-crypt/", ref: "project_arcade_game_detail_ai_incident_analyzer/screen.png" },
  { name: "about", path: "/about/", ref: "project_arcade_engineer_profile_about/screen.png" },
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

for (const { name, path, ref } of ROUTES) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce", // deterministic: reveals settled, no animation frames
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(BASE + path, { waitUntil: "load" });
  // Walk the page so ScrollReveal sections have revealed (same trick as
  // the *-shots debug tests — full-page capture never scrolls itself).
  await page.evaluate(async () => {
    const step = window.innerHeight / 2;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(400);
  const oursPath = join(OUT, `${name}-ours.png`);
  await page.screenshot({ path: oursPath, fullPage: true });
  await page.close();

  const refMeta = await sharp(join(REF, ref)).metadata();
  const oursMeta = await sharp(oursPath).metadata();

  const refPanel = await sharp(join(REF, ref))
    .resize({ width: SIDE_W })
    .png()
    .toBuffer();
  const oursPanel = await sharp(oursPath)
    .resize({ width: SIDE_W })
    .png()
    .toBuffer();
  const refH = Math.round((refMeta.height / refMeta.width) * SIDE_W);
  const oursH = Math.round((oursMeta.height / oursMeta.width) * SIDE_W);
  const gap = 16;

  await sharp({
    create: {
      width: SIDE_W * 2 + gap,
      height: Math.max(refH, oursH),
      channels: 4,
      background: { r: 8, g: 10, b: 14, alpha: 1 },
    },
  })
    .composite([
      { input: refPanel, left: 0, top: 0 },
      { input: oursPanel, left: SIDE_W + gap, top: 0 },
    ])
    .png()
    .toFile(join(OUT, `${name}-compare.png`));

  console.log(
    `${name}: ref ${refMeta.width}×${refMeta.height} | ours ${oursMeta.width}×${oursMeta.height}` +
      `${errors.length ? ` | PAGEERRORS: ${errors.join(" | ")}` : ""} → tests/artifacts/visual/${name}-compare.png`,
  );
}

await browser.close();
console.log("\nreview the *-compare.png files: left = Stitch reference, right = build (1280px)");
