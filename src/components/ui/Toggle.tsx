"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * On/off switch (`role="switch"`). When `label` is given it is rendered
 * beside the track and wired with `<label for>` so tapping the text toggles.
 */
export function Toggle({
  checked,
  onChange,
  label,
  id,
  disabled,
  className,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: ReactNode;
  id?: string;
  disabled?: boolean;
  className?: string;
}) {
  const control = (
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-border",
        "bg-bg-elevated transition-colors duration-200",
        checked && "border-accent/60 bg-accent/25",
        "disabled:opacity-50",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "ml-0.5 inline-block h-4 w-4 rounded-full bg-muted transition-transform duration-200",
          checked && "translate-x-5 bg-accent",
        )}
      />
    </button>
  );

  if (!label) return control;
  return (
    <span className="flex min-h-[44px] items-center gap-3">
      {control}
      {label}
    </span>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
}

/**
 * Radio-group style segmented control (theme switcher, view toggles, sorts).
 * Fully keyboard operable: arrows / Home / End move the selection.
 */
export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  className,
  optionClassName,
}: {
  value: T;
  onChange: (next: T) => void;
  options: SegmentedOption<T>[];
  ariaLabel: string;
  className?: string;
  optionClassName?: string;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const idx = options.findIndex((o) => o.value === value);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % options.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + options.length) % options.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = options.length - 1;
    if (next >= 0) {
      e.preventDefault();
      onChange(options[next].value);
      refs.current[next]?.focus();
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className={cn(
        "inline-flex items-center gap-0.5 rounded border border-border bg-bg-elevated p-0.5",
        className,
      )}
    >
      {options.map((opt, i) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(opt.value)}
            className={cn(
              "telemetry min-h-[36px] rounded px-2.5 transition-colors",
              active ? "bg-accent/15 text-accent" : "text-muted hover:bg-surface hover:text-text",
              optionClassName,
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
