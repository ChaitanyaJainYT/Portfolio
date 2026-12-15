import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Pulsing placeholder block. `aria-hidden` — purely decorative (plan §8.3). */
export function Skeleton({
  className,
  rounded = "rounded",
}: {
  className?: string;
  rounded?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn("block animate-pulse bg-surface", rounded, className)}
    />
  );
}

/** Spinner (inline loading state for buttons/forms). */
export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-2">
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        className={cn("h-4 w-4 animate-spin text-current", className)}
      >
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
        <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
      {label ? <span className="telemetry text-muted">{label}</span> : null}
      <span className="sr-only">{label ?? "Loading"}</span>
    </span>
  );
}

/** Friendly empty / no-results state with an optional action. */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border",
        "bg-surface/50 px-6 py-12 text-center",
        className,
      )}
    >
      {icon ? (
        <span aria-hidden className="text-muted">
          {icon}
        </span>
      ) : null}
      <p className="font-display text-base font-bold uppercase tracking-wider text-text">{title}</p>
      {description ? <p className="max-w-md text-sm text-muted">{description}</p> : null}
      {action}
    </div>
  );
}
