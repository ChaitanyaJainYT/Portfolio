import { ChevronRight } from "lucide-react";

/**
 * Data-driven pipeline strip (BUILD_PLAN §1.3): rendered purely from the
 * optional `project.diagram.steps` field — never from hardcoded copy —
 * and hidden entirely when the field is absent. CSS/HTML (not SVG) with
 * a horizontal scroll on narrow screens.
 */
export function DiagramStrip({ steps }: { steps: Array<{ label: string; sub?: string }> }) {
  if (steps.length === 0) return null;

  return (
    <div className="overflow-x-auto pb-2">
      <ol aria-label="Pipeline flow" className="flex min-w-max items-center">
        {steps.map((step, i) => (
          <li key={`${step.label}-${i}`} className="flex items-center">
            <div className="flex w-36 flex-col items-center gap-0.5 rounded border border-border bg-bg-elevated px-3 py-2.5 text-center sm:w-40">
              <span className="font-display text-xs font-bold uppercase leading-tight tracking-wide text-text">
                {step.label}
              </span>
              {step.sub ? <span className="telemetry text-muted">{step.sub}</span> : null}
            </div>
            {i < steps.length - 1 ? (
              <span aria-hidden className="flex shrink-0 items-center text-accent">
                <span className="h-px w-5 border-t border-dashed border-accent/70 sm:w-8" />
                <ChevronRight className="-ml-1 h-3.5 w-3.5" />
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
