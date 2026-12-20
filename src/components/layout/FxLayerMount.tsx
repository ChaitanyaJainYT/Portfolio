"use client";

import dynamic from "next/dynamic";

/**
 * Plan §16 lists BackgroundFX among the dynamic imports: the cursor glow,
 * Konami easter egg, console greeting and tile blips are post-hydration
 * decoration — nothing here affects first paint, so it ships as an async
 * chunk instead of the first-load bundle.
 */
const FxLayer = dynamic(() => import("./FxLayer"), { ssr: false });

export default FxLayer;
