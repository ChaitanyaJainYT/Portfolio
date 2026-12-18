/**
 * Per-effect toggles for the Phase 8 polish extras (plan §20: "extras are
 * all individually disableable"). One localStorage key holds every flag so
 * the navbar toggle, the command palette's Settings group and the features
 * themselves all read the same source of truth.
 *
 * Defaults: sound OFF (plan §13: never autoplay), everything else ON.
 * Client-only: every reader runs in effects/handlers, never during SSR.
 */

export type FxPrefs = {
  /** UI blips (WebAudio, no files). Default OFF. */
  sound: boolean;
  /** Cursor-following glow (desktop only; CSS also hides it on reduce). */
  cursor: boolean;
  /** Page-enter fade on route change (template.tsx). */
  transitions: boolean;
  /** Easter eggs: Konami rainbow theme + console greeting. */
  eggs: boolean;
};

export const FX_DEFAULTS: FxPrefs = {
  sound: false,
  cursor: true,
  transitions: true,
  eggs: true,
};

const KEY = "arcade-fx";
export const FX_CHANGE = "arcade:fx-change";

let cache: FxPrefs | null = null;

/** Read prefs (cached after first read; try/catch for Safari private mode). */
export function loadFx(): FxPrefs {
  if (cache) return cache;
  let out: FxPrefs = { ...FX_DEFAULTS };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) out = { ...out, ...(JSON.parse(raw) as Partial<FxPrefs>) };
  } catch {
    /* private mode / corrupt value → defaults */
  }
  cache = out;
  return out;
}

/** Persist a patch and notify every listener (navbar, palette, FxLayer). */
export function saveFx(patch: Partial<FxPrefs>): FxPrefs {
  const next: FxPrefs = { ...loadFx(), ...patch };
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* Safari private mode */
  }
  window.dispatchEvent(new CustomEvent(FX_CHANGE));
  return next;
}

/** Subscribe to pref changes; returns the unsubscribe function. */
export function onFxChange(cb: () => void): () => void {
  window.addEventListener(FX_CHANGE, cb);
  return () => window.removeEventListener(FX_CHANGE, cb);
}
