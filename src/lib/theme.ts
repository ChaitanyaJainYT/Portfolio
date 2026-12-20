import type { ThemeName } from "@/types";

/** Cycle order for the palette's "Switch theme" action (plan §8.3). */
export const THEME_ORDER: ThemeName[] = ["steam", "cyberpunk", "xbox"];

/**
 * Each theme's `--bg` (mirrors globals.css) for <meta name="theme-color">
 * so the mobile browser chrome blends in (plan §17). Includes "rainbow"
 * (the transient Konami theme, FxLayer) — never persisted, but it does
 * paint the page while active.
 */
export const THEME_COLORS: Record<ThemeName | "rainbow", string> = {
  steam: "#10131a",
  cyberpunk: "#0a0a0a",
  xbox: "#0b0b0b",
  rainbow: "#150a26",
};

/**
 * Mirror the active theme into <meta name="theme-color">. Called from
 * applyTheme (theme switch) and FxLayer (rainbow in/out); the static tag
 * from `viewport.themeColor` covers the first paint, the layout's
 * themeScript covers a restored non-default theme before hydration.
 */
export function syncThemeColor(): void {
  const name = document.documentElement.getAttribute("data-theme") ?? "steam";
  const color = THEME_COLORS[name as ThemeName | "rainbow"] ?? THEME_COLORS.steam;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", color);
}

/**
 * Persist + apply a theme (plan §6.1): sets `data-theme` on <html> and
 * mirrors it to localStorage so the no-flash script in the layout can
 * restore it before first paint. Shared by ThemeSwitcher and the
 * command palette's quick action.
 */
export function applyTheme(id: ThemeName): void {
  document.documentElement.setAttribute("data-theme", id);
  syncThemeColor();
  try {
    localStorage.setItem("arcade-theme", id);
  } catch {
    /* Safari private mode */
  }
}

/** The theme currently applied to the document (defaults to steam). */
export function currentTheme(): ThemeName {
  const t = document.documentElement.getAttribute("data-theme");
  return t === "cyberpunk" || t === "xbox" ? t : "steam";
}

/** The next theme in the cycle (steam → cyberpunk → xbox → steam). */
export function nextTheme(): ThemeName {
  const i = THEME_ORDER.indexOf(currentTheme());
  return THEME_ORDER[(i + 1) % THEME_ORDER.length];
}
