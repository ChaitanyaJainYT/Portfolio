#!/usr/bin/env node
/**
 * Scaffolds a new project — `npm run new:project "My New Project"` (plan §5.8).
 *
 * 1. Derives a unique kebab-case slug from the title.
 * 2. Creates public/projects/<slug>/shots/ with a README on image sizes.
 * 3. Appends a hidden stub entry to content/projects.json, preserving the
 *    file's existing formatting (string-level insertion, no re-formatting).
 *
 * The stub passes validation (hidden drafts are exempt from warnings), so
 * `npm run validate && npm run dev` works immediately.
 */
import fs from "node:fs";
import path from "node:path";
import { deriveSlug } from "../src/lib/schemas.ts";

const title = process.argv.slice(2).join(" ").trim();
if (!title || title === "--help" || title === "-h") {
  console.log('Usage: npm run new:project "My New Project"');
  process.exit(title ? 0 : 1);
}

const CONTENT_FILE = path.join(process.cwd(), "content", "projects.json");
const raw = fs.readFileSync(CONTENT_FILE, "utf8");

let data;
try {
  data = JSON.parse(raw);
} catch (error) {
  console.error(`✖ content/projects.json → invalid JSON: ${error.message}`);
  process.exit(1);
}

const slug = deriveSlug(title);
const exists = (data.projects ?? []).some(
  (p) => p.slug === slug || deriveSlug(p.title ?? "") === slug,
);
if (exists) {
  console.error(`✖ a project with slug "${slug}" already exists — pick a different title.`);
  process.exit(1);
}

/* 1. Image folder ---------------------------------------------------- */
const shotsDir = path.join(process.cwd(), "public", "projects", slug, "shots");
fs.mkdirSync(shotsDir, { recursive: true });
fs.writeFileSync(
  path.join(shotsDir, "README.md"),
  `# Screenshots — ${title}

Drop images for this project here, named in playback order:

    01-hero.webp
    02-detail.webp

- Prefer WebP at 1600×900 (16:9), each ≤ 300 KB (validation warns above that).
- Files are auto-discovered in filename order when \`screenshots\` is omitted
  from content/projects.json; alt text defaults to the humanized filename.
`,
  "utf8",
);

/* 2. Stub entry appended without reformatting the file --------------- */
const now = new Date();
const startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
const stub = {
  title,
  slug,
  description: "TODO: replace with a 20-300 character description of the project.",
  startDate,
  tech: ["TODO"],
  hidden: true,
  _todo: "Fill this in, then delete this note and set hidden to false.",
};

const updated = insertIntoProjectsArray(raw, JSON.stringify(stub, null, 2));
try {
  JSON.parse(updated); // never write a file we can't re-read
} catch (error) {
  console.error(`✖ insertion produced invalid JSON (${error.message}) — content/projects.json unchanged.`);
  process.exit(1);
}
fs.writeFileSync(CONTENT_FILE, updated, "utf8");

console.log(`✓ scaffolded public/projects/${slug}/shots/ and added a hidden stub to content/projects.json`);
console.log("\nNext steps:");
console.log(`  1. Edit content/projects.json — fill in the "${title}" entry.`);
console.log("  2. Add cover/hero images (optional) and screenshots to the shots/ folder.");
console.log('  3. npm run validate && npm run dev — then set "hidden": false to publish.');

/**
 * Inserts `entryJson` (already indented as an object literal) as the last
 * element of the top-level "projects" array, keeping all other formatting.
 */
function insertIntoProjectsArray(text, entryJson) {
  const match = /"projects"\s*:\s*\[/.exec(text);
  if (!match) {
    console.error('✖ could not find the "projects" array in content/projects.json.');
    process.exit(1);
  }

  let depth = 1;
  let inString = false;
  let quote = "";
  let escaped = false;
  let lastNonWs = match.index + match[0].length - 1; // the "[" itself
  let closeIdx = -1;

  for (let i = match.index + match[0].length; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      quote = ch;
    } else if (ch === "[" || ch === "{") {
      depth++;
    } else if (ch === "]" || ch === "}") {
      depth--;
      if (depth === 0) {
        closeIdx = i;
        break;
      }
    }
    if (!/\s/.test(ch)) lastNonWs = i;
  }

  if (closeIdx === -1) {
    console.error('✖ unbalanced brackets in content/projects.json.');
    process.exit(1);
  }

  const isEmpty = lastNonWs === match.index + match[0].length - 1;
  const indented = entryJson
    .split("\n")
    .map((line, i) => (i === 0 ? line : `    ${line}`))
    .join("\n");

  if (isEmpty) {
    return `${text.slice(0, closeIdx)}\n    ${indented}\n  ${text.slice(closeIdx)}`;
  }
  return `${text.slice(0, lastNonWs + 1)},\n    ${indented}${text.slice(lastNonWs + 1)}`;
}
