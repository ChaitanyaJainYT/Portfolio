import { Gauge } from "lucide-react";

/**
 * Key metric tiles (plan §11.4 / mockup "Industrial HUD"): one tile per
 * `metrics` entry from JSON. Hidden when the project has none.
 */
export function MetricTiles({ metrics }: { metrics: Record<string, string> }) {
  const entries = Object.entries(metrics);
  if (entries.length === 0) return null;

  return (
    <section
      aria-label="Key metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {entries.map(([label, value]) => (
        <div
          key={label}
          className="group relative flex items-center gap-4 overflow-hidden rounded-lg border border-border bg-surface p-4 shadow-lg"
        >
          <span
            aria-hidden
            className="absolute -bottom-5 -right-5 h-20 w-20 rounded-full bg-accent/10 blur-xl transition-colors group-hover:bg-accent/20"
          />
          <span className="relative rounded border border-border bg-bg-elevated p-2.5 text-accent">
            <Gauge className="h-5 w-5" aria-hidden />
          </span>
          <div className="relative min-w-0">
            <p className="font-display text-2xl font-bold leading-none tracking-tight text-accent">
              {value}
            </p>
            <p className="mt-1 truncate font-display text-sm font-semibold uppercase tracking-wide text-text">
              {label}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}
