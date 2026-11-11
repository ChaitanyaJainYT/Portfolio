import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Game-state status pill (plan §6.3). Text label always present — not color-only. */
const STATUS_STYLES: Record<string, string> = {
  Released: "text-success border-success/30 bg-success/10",
  "In Development": "text-warn border-warn/30 bg-warn/10",
  "Early Access": "text-accent border-accent/30 bg-accent/10",
  Prototype: "text-accent border-accent/30 bg-accent/10",
  Archived: "text-muted border-border bg-surface",
};

export function StatusPill({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "telemetry inline-flex items-center gap-1 rounded border px-1.5 py-0.5",
        STATUS_STYLES[status] ?? STATUS_STYLES.Archived,
        className,
      )}
    >
      <span aria-hidden className="inline-block h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

type Tone = "default" | "accent" | "success" | "warn" | "rare" | "epic" | "legendary";

const TONES: Record<Tone, string> = {
  default: "border-border bg-surface text-muted",
  accent: "border-accent/40 bg-accent/10 text-accent",
  success: "border-success/40 bg-success/10 text-success",
  warn: "border-warn/40 bg-warn/10 text-warn",
  rare: "border-accent/50 bg-accent/10 text-accent",
  epic: "border-[#a78bfa]/50 bg-[#a78bfa]/10 text-[#c4b5fd]",
  legendary: "border-[#f5c518]/50 bg-[#f5c518]/10 text-[#f5c518]",
};

export function Badge({
  children,
  tone = "default",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span className={cn("telemetry inline-flex items-center gap-1 rounded border px-1.5 py-0.5", TONES[tone], className)}>
      {children}
    </span>
  );
}
