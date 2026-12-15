"use client";

import { useEffect, useRef, useState } from "react";
import { Palette, Check } from "lucide-react";
import { IconButton, SegmentedControl, type SegmentedOption } from "@/components/ui";
import type { ThemeName } from "@/types";

const THEMES: { id: ThemeName; label: string; swatch: [string, string] }[] = [
  { id: "steam", label: "Steam", swatch: ["#10131a", "#66c0f4"] },
  { id: "cyberpunk", label: "Cyber", swatch: ["#0a0a0a", "#00f5ff"] },
  { id: "xbox", label: "Xbox", swatch: ["#0b0b0b", "#9bf00b"] },
];

const OPTIONS: SegmentedOption<ThemeName>[] = THEMES.map((t) => ({
  value: t.id,
  label: t.label,
}));

function applyTheme(id: ThemeName) {
  document.documentElement.setAttribute("data-theme", id);
  try {
    localStorage.setItem("arcade-theme", id);
  } catch {
    /* Safari private mode */
  }
}

/**
 * Desktop (≥lg): inline STEAM / CYBER / XBOX text toggles (Stitch navbar).
 * Mobile: palette icon button opening an accessible popover.
 */
export default function ThemeSwitcher() {
  const [active, setActive] = useState<ThemeName | null>(null);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    setActive((current === "cyberpunk" || current === "xbox" ? current : "steam"));
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (id: ThemeName) => {
    applyTheme(id);
    setActive(id);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      {/* Inline toggles — desktop */}
      <div className="hidden lg:block">
        <SegmentedControl
          ariaLabel="Theme"
          value={active ?? "steam"}
          onChange={choose}
          options={OPTIONS}
        />
      </div>

      {/* Icon + popover — mobile/tablet */}
      <IconButton
        ref={buttonRef}
        icon={<Palette className="h-5 w-5" aria-hidden />}
        label="Switch theme"
        aria-haspopup="menu"
        aria-expanded={open}
        className="lg:hidden"
        onClick={() => setOpen((v) => !v)}
      />

      {open ? (
        <div
          role="menu"
          aria-label="Choose theme"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-44 rounded border border-border bg-bg-elevated p-1 shadow-2xl lg:hidden"
        >
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="menuitemradio"
              aria-checked={active === t.id}
              onClick={() => choose(t.id)}
              className="flex w-full items-center gap-2 rounded px-2 py-3 text-left transition-colors hover:bg-surface"
            >
              <span
                aria-hidden
                className="h-4 w-4 shrink-0 rounded-sm border border-border"
                style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)` }}
              />
              <span className="telemetry flex-1 text-text">{t.label}</span>
              {active === t.id ? <Check className="h-4 w-4 text-accent" aria-hidden /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
