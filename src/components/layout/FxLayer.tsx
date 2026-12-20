"use client";

import { useEffect, useRef, useState } from "react";
import { FX_DEFAULTS, loadFx, onFxChange, type FxPrefs } from "@/lib/fx";
import { playBlip } from "@/lib/sound";
import { syncThemeColor } from "@/lib/theme";

/** Konami code: ↑↑↓↓←→←→BA (plan §13 easter eggs). */
const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];
const CHEAT_MS = 12_000;

/**
 * Phase 8 polish layer (plan §13/§20), mounted once in the root layout:
 *  - cursor-following glow (desktop, fine pointer; CSS hides it under
 *    reduced motion and when the `cursor` pref is off)
 *  - `data-fx-*` attributes on <html> so CSS can disable the page-enter
 *    fade / glow per the prefs (D18: preference gates live in CSS/attrs,
 *    never in rendered structure)
 *  - game-tile hover/click blips (delegated — GameTile stays a server component)
 *  - easter eggs: Konami → temporary rainbow theme + toast, console greeting
 *
 * All of it is individually disableable via `arcade-fx` (navbar toggle +
 * command palette Settings group).
 */
export default function FxLayer({ handle, email }: { handle: string; email?: string }) {
  const [fx, setFx] = useState<FxPrefs>(FX_DEFAULTS);
  const [finePointer, setFinePointer] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  /* Prefs → state + <html data-fx-*> (CSS reads the attributes). */
  useEffect(() => {
    const apply = () => {
      const p = loadFx();
      setFx(p);
      const root = document.documentElement;
      if (p.transitions) delete root.dataset.fxTransitions;
      else root.dataset.fxTransitions = "off";
      if (p.cursor) delete root.dataset.fxCursor;
      else root.dataset.fxCursor = "off";
      setFinePointer(window.matchMedia("(pointer: fine)").matches);
    };
    apply();
    return onFxChange(apply);
  }, []);

  /* Cursor glow: only rendered for fine pointers with the pref on. The
     initial position parks it off-screen; pointermove (rAF-throttled)
     drags it under the cursor. */
  const glowOn = fx.cursor && finePointer;
  useEffect(() => {
    if (!glowOn) return;
    const el = glowRef.current;
    if (!el) return;
    let raf = 0;
    let x = -999;
    let y = -999;
    const paint = () => {
      raf = 0;
      el.style.transform = `translate3d(${x - 180}px, ${y - 180}px, 0)`;
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [glowOn]);

  /* Game-tile blips via delegation (GameTile stays a server component).
     Hover blips debounce per tile so a jittery pointer doesn't machine-gun. */
  useEffect(() => {
    let lastTile: Element | null = null;
    let lastAt = 0;
    const over = (e: MouseEvent) => {
      const tile = (e.target as Element | null)?.closest?.(".game-tile");
      if (!tile) return;
      const now = performance.now();
      if (tile === lastTile && now - lastAt < 900) return;
      lastTile = tile;
      lastAt = now;
      playBlip("hover");
    };
    const click = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.(".game-tile")) playBlip("click");
    };
    document.addEventListener("mouseover", over, { passive: true });
    document.addEventListener("click", click, { passive: true });
    return () => {
      document.removeEventListener("mouseover", over);
      document.removeEventListener("click", click);
    };
  }, []);

  /* Konami → temporary rainbow theme + toast (never persisted: the no-flash
     theme script only restores steam/cyberpunk/xbox, so a reload reverts). */
  useEffect(() => {
    if (!fx.eggs) return;
    let i = 0;
    let revert = 0;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      i = k === KONAMI[i] ? i + 1 : k === KONAMI[0] ? 1 : 0;
      if (i !== KONAMI.length) return;
      i = 0;
      const prev = document.documentElement.getAttribute("data-theme") ?? "steam";
      document.documentElement.setAttribute("data-theme", "rainbow");
      syncThemeColor();
      playBlip("cheat");
      setToast("Cheat code activated! 🎮");
      window.clearTimeout(revert);
      revert = window.setTimeout(() => {
        document.documentElement.setAttribute("data-theme", prev);
        syncThemeColor();
        setToast(null);
      }, CHEAT_MS);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(revert);
      setToast(null);
    };
  }, [fx.eggs]);

  /* Console greeting for recruiters poking around DevTools (plan §13). */
  useEffect(() => {
    if (!fx.eggs) return;
    console.log(
      `%c🎮 ${handle} — ARCADE SYSTEM%c\n` +
        `Hey — thanks for digging into the source. Reach me: ${
          email ?? "the Co-op section on the site"
        }\n` +
        `Psst: ↑↑↓↓←→←→BA somewhere on this page does something.`,
      "color:#66c0f4;font-size:15px;font-weight:bold",
      "color:#bfc8d0;font-size:12px",
    );
  }, [fx.eggs, handle, email]);

  return (
    <>
      {glowOn ? (
        <div ref={glowRef} aria-hidden className="cursor-glow" data-testid="cursor-glow" />
      ) : null}
      {/* role="status" already implies aria-live="polite" — an explicit
          duplicate breaks strict-mode live-region queries in tests. */}
      <div role="status" className="fx-toast">
        {toast ?? ""}
      </div>
    </>
  );
}
