import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Launcher-category section header: `── TITLE ──` with accent rule
 * and an optional right-aligned telemetry caption (Stitch DESIGN.md).
 */
export function SectionHeader({
  title,
  kicker,
  telemetry,
  className,
  id,
  as = "h2",
}: {
  title: string;
  kicker?: string;
  telemetry?: ReactNode;
  className?: string;
  id?: string;
  /** Heading level — pages whose title is the page's main heading use `h1`. */
  as?: "h1" | "h2" | "h3";
}) {
  const Heading = as;
  return (
    <div className={cn("mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2", className)}>
      <div className="min-w-0">
        {kicker ? <p className="telemetry mb-1 text-accent">{kicker}</p> : null}
        <div className="flex items-center gap-3">
          <span aria-hidden className="section-rule h-px w-8 shrink-0 sm:w-12" />
          <Heading
            id={id}
            className="font-display text-xl font-bold uppercase tracking-wider text-text sm:text-2xl"
          >
            {title}
          </Heading>
        </div>
      </div>
      {telemetry ? <span className="telemetry shrink-0 text-muted">{telemetry}</span> : null}
    </div>
  );
}
