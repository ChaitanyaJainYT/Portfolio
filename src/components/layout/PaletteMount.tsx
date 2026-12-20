"use client";

import dynamic from "next/dynamic";

/**
 * Plan §16 mandates CommandPalette as a dynamic import: fuse + palette UI
 * stay out of the first-load bundle and load right after hydration (ssr
 * skipped — the ⌘K overlay only ever exists client-side).
 */
const CommandPalette = dynamic(() => import("./CommandPalette"), { ssr: false });

export type { PaletteProject } from "./CommandPalette";

export default CommandPalette;
