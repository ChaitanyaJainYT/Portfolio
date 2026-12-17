import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { NormalizedProject } from "@/lib/schemas";

/**
 * Prev / next navigation in library order (plan §11.9, mockup "session
 * bar"): two cards with a position counter between them.
 */
export function PrevNextNav({
  prev,
  next,
  index,
  total,
}: {
  prev?: NormalizedProject;
  next?: NormalizedProject;
  /** 0-based position of the current project in library order. */
  index: number;
  total: number;
}) {
  return (
    <nav
      aria-label="Previous and next project"
      className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface p-4"
    >
      {prev ? (
        <Link
          href={`/projects/${prev.slug}/`}
          className="group flex min-w-0 items-center gap-2 text-left"
        >
          <ChevronLeft
            className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-accent"
            aria-hidden
          />
          <span className="flex min-w-0 flex-col">
            <span className="telemetry text-muted">Previous</span>
            <span className="truncate font-display text-sm font-bold uppercase tracking-wide text-text transition-colors group-hover:text-accent">
              {prev.title}
            </span>
          </span>
        </Link>
      ) : (
        <span className="telemetry text-muted">Start of library</span>
      )}

      <span aria-hidden className="telemetry shrink-0 text-muted">
        {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </span>

      {next ? (
        <Link
          href={`/projects/${next.slug}/`}
          className="group flex min-w-0 items-center gap-2 text-right"
        >
          <span className="flex min-w-0 flex-col">
            <span className="telemetry text-muted">Next</span>
            <span className="truncate font-display text-sm font-bold uppercase tracking-wide text-text transition-colors group-hover:text-accent">
              {next.title}
            </span>
          </span>
          <ChevronRight
            className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-accent"
            aria-hidden
          />
        </Link>
      ) : (
        <span className="telemetry text-muted">End of library</span>
      )}
    </nav>
  );
}
