import type { ThemeName } from "@/types";

/** Cycle order for the palette's "Switch theme" action (plan §8.3). */
export const THEME_ORDER: ThemeName[] = ["steam", "cyberpunk", "xbox"];

/**
 * Persist + apply a theme (plan §6.1): sets `data-theme` on <html> and
 * mirrors it to localStorage so the no-flash script in the layout can
 * restore it before first paint. Shared by ThemeSwitcher and the
 * command palette's quick action.
 */
export function applyTheme(id: ThemeName): void {
  document.documentElement.setAttribute("data-theme", id);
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
