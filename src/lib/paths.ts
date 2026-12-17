/** Base path for GitHub Pages ('' for user site, '/repo-name' for project site). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Canonical site origin (no trailing slash), set by CI. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/**
 * Use for every string path to something in /public
 * (img src, pdf href, JSON fetch). `next/link` handles basePath
 * automatically — do NOT wrap Link hrefs with this.
 */
export function withBase(p: string): string {
  return `${BASE_PATH}${p.startsWith("/") ? p : `/${p}`}`;
}

/** Absolute URL for canonical/OG/JSON-LD usage. */
export function absoluteUrl(p: string): string {
  return `${SITE_URL}${withBase(p)}`;
}

/**
 * Href for file downloads rendered as a plain `<a>` (Button/IconButton skip
 * the router for downloads, so nothing else applies basePath to them).
 * Idempotent: paths already carrying the base prefix pass through untouched.
 */
export function fileHref(href: string): string {
  if (!href.startsWith("/") || href.startsWith(`${BASE_PATH}/`)) return href;
  return `${BASE_PATH}${href}`;
}
