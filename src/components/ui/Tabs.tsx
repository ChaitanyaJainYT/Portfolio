"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: ReactNode;
  content: ReactNode;
}

/**
 * WAI-ARIA tabs: roving tabindex, Left/Right/Home/End keys, `aria-controls`
 * wiring. Only the active panel is mounted (cheap under static export).
 */
export function Tabs({
  items,
  defaultValue,
  value,
  onChange,
  ariaLabel,
  className,
  listClassName,
  panelClassName,
}: {
  items: TabItem[];
  defaultValue?: string;
  value?: string;
  onChange?: (id: string) => void;
  ariaLabel: string;
  className?: string;
  listClassName?: string;
  panelClassName?: string;
}) {
  const uid = useId();
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.id);
  const active = value ?? internal;
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const select = (id: string) => {
    if (value === undefined) setInternal(id);
    onChange?.(id);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const idx = items.findIndex((t) => t.id === active);
    let next = -1;
    if (e.key === "ArrowRight") next = (idx + 1) % items.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    if (next >= 0) {
      e.preventDefault();
      select(items[next].id);
      refs.current[items[next].id]?.focus();
    }
  };

  const current = items.find((t) => t.id === active) ?? items[0];

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        onKeyDown={onKeyDown}
        className={cn("flex gap-1 overflow-x-auto border-b border-border", listClassName)}
      >
        {items.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                refs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${uid}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(tab.id)}
              className={cn(
                "relative min-h-[44px] whitespace-nowrap px-4 font-display text-sm font-semibold",
                "uppercase tracking-wider transition-colors",
                selected ? "text-accent" : "text-muted hover:text-text",
              )}
            >
              {tab.label}
              {selected ? (
                <span aria-hidden className="absolute inset-x-2 bottom-0 h-0.5 bg-accent" />
              ) : null}
            </button>
          );
        })}
      </div>
      {current ? (
        <div
          role="tabpanel"
          id={`${uid}-panel-${current.id}`}
          aria-labelledby={`${uid}-tab-${current.id}`}
          tabIndex={0}
          className={cn("focus-visible:outline-2 focus-visible:outline-offset-2", panelClassName)}
        >
          {current.content}
        </div>
      ) : null}
    </div>
  );
}
