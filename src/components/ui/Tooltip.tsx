import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Side = "top" | "bottom" | "left" | "right";

const SIDE: Record<Side, string> = {
  top: "bottom-[calc(100%+6px)] left-1/2 -translate-x-1/2",
  bottom: "top-[calc(100%+6px)] left-1/2 -translate-x-1/2",
  left: "right-[calc(100%+6px)] top-1/2 -translate-y-1/2",
  right: "left-[calc(100%+6px)] top-1/2 -translate-y-1/2",
};

/**
 * Hover/focus tooltip. The trigger must already carry an accessible name
 * (`aria-label` or visible text) — this bubble is a visual supplement
 * (`aria-hidden`), per plan §15 (no content conveyed by tooltip alone).
 */
export function Tooltip({
  label,
  children,
  side = "top",
  className,
}: {
  label: string;
  children: ReactNode;
  side?: Side;
  className?: string;
}) {
  return (
    <span className={cn("group relative inline-flex", className)}>
      {children}
      <span
        role="tooltip"
        aria-hidden
        className={cn(
          "telemetry pointer-events-none absolute z-50 whitespace-nowrap rounded border border-border",
          "bg-bg-elevated px-2 py-1 text-text opacity-0 shadow-lg",
          "transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100",
          SIDE[side],
        )}
      >
        {label}
      </span>
    </span>
  );
}
