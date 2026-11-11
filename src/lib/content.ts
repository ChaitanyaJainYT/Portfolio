import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { NavLink, Profile, SiteConfig } from "@/types";

const CONTENT_DIR = path.join(process.cwd(), "content");

/** Memoize reads per build (module scope lives for the whole `next build`). */
const cache = new Map<string, unknown>();

function readJson<T>(file: string): T {
  const hit = cache.get(file);
  if (hit !== undefined) return hit as T;
  const raw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf8");
  const parsed = JSON.parse(raw) as T;
  // Strip "$schema" and other underscore-prefixed bookkeeping keys.
  cache.set(file, parsed);
  return parsed;
}

export function getSiteConfig(): SiteConfig {
  return readJson<SiteConfig>("site.json");
}

export function getProfile(): Profile {
  return readJson<Profile>("profile.json");
}

/** Nav links derived from site.json (section toggles can hide entries later). */
export function getNavLinks(): NavLink[] {
  const site = getSiteConfig();
  return [
    { label: site.nav.store, href: "/", match: "/" },
    { label: site.nav.library, href: "/projects/", match: "/projects" },
    { label: site.nav.profile, href: "/about/", match: "/about" },
    { label: site.nav.contact, href: "/#contact", match: "/#contact" },
  ];
}
