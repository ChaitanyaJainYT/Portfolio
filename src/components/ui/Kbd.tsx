import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Keyboard hint chip (⌘K, Esc, / …). */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "telemetry rounded border border-border bg-surface px-1 py-0.5 text-[10px] text-muted",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
