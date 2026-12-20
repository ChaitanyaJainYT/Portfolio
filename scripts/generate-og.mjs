/**
 * Generates static sharing/PWA assets with sharp (plan §17):
 *   public/og/default.png            1200×630 — home/about/Twitter card
 *   public/og/<slug>.png             1200×630 — per-project OpenGraph image
 *   public/icons/icon-192.png        manifest icon (any purpose)
 *   public/icons/icon-512.png        manifest icon (any purpose)
 *   public/icons/icon-512-maskable.png  manifest icon (maskable purpose)
 *
 * Art mirrors <CoverArt>'s deterministic style (djb2 hash → gradient angle/
 * grid offset, wrapped uppercase title) so the sharing card matches the
 * site. Runs via `prebuild`, so every `npm run build` (local + CI) refreshes
 * them from the current content — nothing to keep in sync by hand.
 * Output is gitignored.
 */
import { mkdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const readJson = async (p) => JSON.parse(await readFile(path.join(ROOT, p), "utf8"));

/* Mirror of src/lib/categories.ts (plain-ESM script can't import TS). */
const CATEGORY_COLORS = {
  ai: "#a78bfa",
  automation: "#f0a500",
  web: "#66c0f4",
  cloud: "#38bdf8",
  tools: "#a4d007",
  mobile: "#ff6b6b",
  data: "#2dd4bf",
  game: "#f5c518",
};
const GENERIC_COLOR = "#94a3b8";
const STATUS_COLORS = {
  Released: "#a4d007",
  "In Development": "#66c0f4",
  "Early Access": "#f0a500",
  Prototype: "#94a3b8",
  Archived: "#64748b",
};

/** djb2 — same as CoverArt (plan §5.4: deterministic across builds). */
function hash(input) {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) >>> 0;
  return h >>> 0;
}

function wrap(text, maxChars, maxLines) {
  const words = String(text).trim().split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars || !current) {
      current = next;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length === maxLines && current.length > maxChars) {
    lines[lines.length - 1] = current.slice(0, maxChars - 1).trimEnd() + "…";
  }
  return lines.slice(0, maxLines);
}

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** 1200×630 card in CoverArt's visual language. */
function ogSvg({ title, hue, statusColor, footer }) {
  const w = 1200;
  const h = 630;
  const seed = hash(title);
  const angle = 105 + (seed % 6) * 15;
  const shift = seed % 44;
  const lines = wrap(title, 22, 3);
  const titleSize = lines.length > 2 ? 74 : 88;
  const gid = `og-${seed.toString(36)}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(${angle - 105} 0.5 0.5)">
      <stop offset="0%" stop-color="${hue}"/>
      <stop offset="45%" stop-color="${hue}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#0b0f14"/>
    </linearGradient>
    <pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse" transform="translate(${shift} ${shift})">
      <path d="M44 0H0V44" fill="none" stroke="#ffffff" stroke-width="1"/>
    </pattern>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="1" fill="#000000"/>
    </pattern>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#${gid})"/>
  <rect width="${w}" height="${h}" fill="url(#grid)" opacity="0.06"/>
  <rect width="${w}" height="${h}" fill="url(#scan)" opacity="0.08"/>
  <g opacity="0.14" fill="#ffffff">
    <rect x="72" y="470" width="300" height="110" rx="10"/>
    <rect x="400" y="470" width="300" height="110" rx="10"/>
    <rect x="728" y="470" width="300" height="110" rx="10"/>
  </g>
  <text x="72" y="150" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="600"
        letter-spacing="6" fill="#ffffff" opacity="0.75">PROJECT ARCADE</text>
  <text x="72" y="300" font-family="Segoe UI, Arial, sans-serif" font-size="${titleSize}" font-weight="700"
        letter-spacing="1" fill="#ffffff" opacity="0.97">${lines
          .map((l, i) => `<tspan x="72" dy="${i === 0 ? 0 : titleSize * 1.16}">${esc(l.toUpperCase())}</tspan>`)
          .join("")}</text>
  <text x="1152" y="76" text-anchor="end" font-family="Consolas, Menlo, monospace" font-size="24"
        letter-spacing="8" fill="#ffffff" opacity="0.5">ARCADE</text>
  <text x="72" y="600" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="500"
        fill="#ffffff" opacity="0.6">${esc(footer)}</text>
  ${statusColor ? `<rect width="${w}" height="10" fill="${statusColor}"/>` : ""}
</svg>`;
}

/** PWA icon: controller glyph on the Steam bg (any + maskable variants). */
function iconSvg({ maskable = false } = {}) {
  const s = maskable ? `transform="translate(256 256) scale(0.7) translate(-256 -256)"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#10131a"/>
  <g ${s}>
    <rect x="64" y="176" width="384" height="160" rx="80" fill="none" stroke="#66c0f4" stroke-width="26"/>
    <rect x="152" y="212" width="52" height="88" rx="10" fill="#e0e2ec"/>
    <rect x="136" y="228" width="84" height="52" rx="10" fill="#e0e2ec"/>
    <circle cx="336" cy="234" r="27" fill="#66c0f4"/>
    <circle cx="380" cy="278" r="27" fill="#a4d007"/>
  </g>
</svg>`;
}

async function png(svg, outRel, width) {
  const out = path.join(ROOT, outRel);
  await mkdir(path.dirname(out), { recursive: true });
  await sharp(Buffer.from(svg), { density: 96 })
    .resize({ width })
    .png({ compressionLevel: 9 })
    .toFile(out);
  const { size } = await stat(out);
  console.log(`  ✓ ${outRel} (${(size / 1024).toFixed(1)} KB)`);
}

const site = await readJson("content/site.json");
const profile = await readJson("content/profile.json");
const { projects } = await readJson("content/projects.json");

console.log("generate-og: rendering sharing cards + icons…");

let cards = 0;
await png(
  ogSvg({
    title: site.seo.defaultTitle,
    hue: "#66c0f4",
    statusColor: null,
    footer: profile.headline ?? "",
  }),
  "public/og/default.png",
  1200,
);
cards++;

for (const p of projects) {
  // Mirror getProjects(): hidden drafts and slugless minimal entries never route.
  if (p.hidden || !p.slug) continue;
  const hue = CATEGORY_COLORS[(p.categories?.[0] ?? "").trim().toLowerCase()] ?? GENERIC_COLOR;
  await png(
    ogSvg({
      title: p.title,
      hue,
      statusColor: STATUS_COLORS[p.status] ?? null,
      footer: p.tagline ?? site.seo.defaultTitle,
    }),
    `public/og/${p.slug}.png`,
    1200,
  );
  cards++;
}

await png(iconSvg(), "public/icons/icon-192.png", 192);
await png(iconSvg(), "public/icons/icon-512.png", 512);
await png(iconSvg({ maskable: true }), "public/icons/icon-512-maskable.png", 512);

console.log(`generate-og: done (${cards} cards, 3 icons).`);
