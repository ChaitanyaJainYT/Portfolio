#!/usr/bin/env node
/**
 * Content validation (plan §5.5) — `npm run validate`.
 *
 * Same checks the build-time loader performs (JSON syntax, Zod schemas,
 * cross-file references, asset existence), runnable standalone so CI can
 * fail fast with a readable file → entry → field message before `build`.
 *
 * Exit code 1 on errors; warnings print but never fail.
 */
import fs from "node:fs";
import path from "node:path";
import {
  FileSchemas,
  crossCheckProjects,
  formatZodIssues,
  issueLine,
} from "../src/lib/schemas.ts";
import { collectAssetIssues } from "../src/lib/assets.ts";
import { normalizeProject } from "../src/lib/normalize.ts";

const CONTENT_DIR = path.join(process.cwd(), "content");
const files = Object.keys(FileSchemas);

const errors = [];
const warnings = [];
const raw = {};
const parsed = {};

for (const file of files) {
  const filePath = path.join(CONTENT_DIR, file);
  let text;
  try {
    text = fs.readFileSync(filePath, "utf8");
  } catch {
    errors.push(`✖ content/${file} → file is missing`);
    continue;
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    errors.push(`✖ content/${file} → invalid JSON: ${error.message}`);
    continue;
  }
  raw[file] = data;

  const result = FileSchemas[file].safeParse(data);
  if (result.success) {
    parsed[file] = result.data;
  } else {
    errors.push(formatZodIssues(file, result.error.issues, data));
  }
}

// Cross-file + asset checks — only meaningful once projects parsed cleanly.
if (parsed["projects.json"]) {
  const normalized = parsed["projects.json"].projects.map(normalizeProject);

  const cross = crossCheckProjects(
    parsed["projects.json"],
    parsed["skills.json"],
    parsed["activity.json"],
  );
  for (const issue of cross.errors) {
    errors.push(issueLine(issue.file, issue.path, raw[issue.file], issue.message));
  }
  for (const issue of cross.warnings) {
    warnings.push(issueLine(issue.file, issue.path, raw[issue.file], issue.message, "⚠"));
  }

  const assets = collectAssetIssues(normalized);
  for (const issue of assets.errors) {
    errors.push(issueLine(issue.file, issue.path, raw[issue.file], issue.message));
  }
  for (const issue of assets.warnings) {
    warnings.push(issueLine(issue.file, issue.path, raw[issue.file], issue.message, "⚠"));
  }
}

for (const line of warnings) console.warn(line);
for (const line of errors) console.error(line);

if (errors.length > 0) {
  console.error(
    `\n✖ ${errors.length} error${errors.length > 1 ? "s" : ""}, ${warnings.length} warning${warnings.length === 1 ? "" : "s"} — content not deployable.`,
  );
  process.exit(1);
}

const projectCount = parsed["projects.json"]?.projects.length ?? 0;
const hiddenCount = parsed["projects.json"]?.projects.filter((p) => p.hidden).length ?? 0;
console.log(
  `✓ ${files.length} content files valid — ${projectCount} projects (${hiddenCount} hidden), ${warnings.length} warning${warnings.length === 1 ? "" : "s"}.`,
);
