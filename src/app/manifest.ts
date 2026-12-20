import type { MetadataRoute } from "next";
import { getSiteConfig } from "@/lib/content";
import { withBase } from "@/lib/paths";

/* output: 'export' requires route handlers to declare static rendering. */
export const dynamic = "force-static";

/**
 * manifest.webmanifest (plan §17): installable PWA shell. `start_url`/
 * `scope`/`icons` are prefixed with the base path explicitly — manifest
 * contents are raw JSON, Next does not rewrite them (paths.ts rule).
 * Icons are produced by `scripts/generate-og.mjs` (prebuild, gitignored).
 */
export default function manifest(): MetadataRoute.Manifest {
  const site = getSiteConfig();
  return {
    name: site.seo.defaultTitle,
    short_name: "Project Arcade",
    description: site.seo.defaultDescription,
    start_url: withBase("/"),
    scope: withBase("/"),
    display: "standalone",
    orientation: "any",
    background_color: "#10131a",
    theme_color: "#10131a",
    icons: [
      { src: withBase("/icons/icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: withBase("/icons/icon-512.png"), sizes: "512x512", type: "image/png" },
      {
        src: withBase("/icons/icon-512-maskable.png"),
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
