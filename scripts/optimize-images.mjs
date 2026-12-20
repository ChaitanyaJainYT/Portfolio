#!/usr/bin/env node
/**
 * Image optimizer (plan §16): converts images dropped into
 * `public/projects/<slug>/raw/` into sized/weighted WebP:
 *
 *   raw/*cover*   → <slug>/cover.webp    ≤ 60 KB   (content field "cover")
 *   raw/*hero*    → <slug>/hero.webp     ≤ 200 KB  (content field "hero")
 *   raw/anything  → shots/<name>.webp    ≤ 150 KB  (auto-discovered gallery)
 *
 * Quality steps down (80 → 40) until the byte cap is met. EXIF is stripped,
 * orientation applied. No-op when no raw/ folders exist — the seed content
 * is placeholder-only until real screenshots land (D2).
 *
 *   npm run optimize:images
 */
import { readdir, mkdir, stat } from "node:fs/promises";
import { extname, join, basename } from "node:path";
import sharp from "sharp";

const PUBLIC = join(process.cwd(), "public");
const PROJECTS = join(PUBLIC, "projects");
const SOURCE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif"]);

const RULES = [
  { match: /cover/i, out: (slug) => join(PROJECTS, slug, "cover.webp"), maxW: 1200, capKB: 60 },
  { match: /hero/i, out: (slug) => join(PROJECTS, slug, "hero.webp"), maxW: 1600, capKB: 200 },
  {
    match: /.*/,
    out: (slug, stem) => join(PROJECTS, slug, "shots", `${stem}.webp`),
    maxW: 1600,
    capKB: 150,
  },
];

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

let slugs = [];
try {
  slugs = (await readdir(PROJECTS, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
} catch {
  console.log("optimize-images: no public/projects — nothing to do.");
  process.exit(0);
}

let converted = 0;
let skipped = 0;

for (const slug of slugs) {
  const rawDir = join(PROJECTS, slug, "raw");
  try {
    await stat(rawDir);
  } catch {
    continue; // no raw/ folder for this project — plan §16 no-op
  }

  const files = (await readdir(rawDir)).filter((f) => SOURCE_EXTS.has(extname(f).toLowerCase()));
  if (files.length === 0) {
    console.log(`  ${slug}/raw: no images`);
    continue;
  }

  for (const file of files) {
    const stem = basename(file, extname(file)).toLowerCase();
    const rule = RULES.find((r) => r.match.test(stem));
    const outPath = rule.out(slug, stem);
    await mkdir(join(outPath, ".."), { recursive: true });

    const input = sharp(join(rawDir, file)).rotate(); // honor EXIF orientation
    const meta = await input.metadata();
    const width = Math.min(meta.width ?? rule.maxW, rule.maxW);

    let written = null;
    for (const quality of [80, 70, 60, 50, 40]) {
      const buf = await sharp(join(rawDir, file))
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality, effort: 5 })
        .toBuffer();
      written = buf;
      if (buf.byteLength <= rule.capKB * 1024) break;
    }

    const { writeFile } = await import("node:fs/promises");
    await writeFile(outPath, written);
    const over = written.byteLength > rule.capKB * 1024;
    if (over) skipped++;
    converted++;
    console.log(
      `  ✓ ${slug}/${file} → ${outPath.split("public" + join("/", ""))[1]} ` +
        `(${width}px, ${kb(written.byteLength)}${over ? ` ⚠ over ${rule.capKB} KB cap` : ` ≤ ${rule.capKB} KB`})`,
    );
  }
}

if (converted === 0) console.log("optimize-images: no raw/ image folders found — nothing to do.");
else console.log(`\noptimize-images: ${converted} image(s) converted${skipped ? `, ${skipped} over cap` : ""}.`);
