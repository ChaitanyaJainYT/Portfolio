#!/usr/bin/env node
/**
 * Generates JSON Schemas from the Zod schemas — `npm run schemas` (plan §5.5).
 *
 * Writes schemas/<file>.schema.json (committed) so editors autocomplete
 * content/*.json. Uses Zod v4's native z.toJSONSchema (decision D10).
 * CI can fail when the committed output is stale:
 *   npm run schemas && git diff --exit-code schemas/
 */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { FileSchemas } from "../src/lib/schemas.ts";

const OUT_DIR = path.join(process.cwd(), "schemas");
fs.mkdirSync(OUT_DIR, { recursive: true });

for (const [file, schema] of Object.entries(FileSchemas)) {
  const outName = file.replace(/\.json$/, ".schema.json");
  // io: "input" → fields with defaults are optional for the editor, which
  // is what the owner writes (output mode would mark them required).
  const json = z.toJSONSchema(schema, { io: "input" });
  fs.writeFileSync(path.join(OUT_DIR, outName), `${JSON.stringify(json, null, 2)}\n`);
  console.log(`✓ schemas/${outName}`);
}

console.log(`\n${Object.keys(FileSchemas).length} schemas generated — commit the schemas/ directory.`);
