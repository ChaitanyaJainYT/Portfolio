import { cn } from "@/lib/utils";

type Tone = "accent" | "success" | "warn" | "danger" | "legendary";

const TONES: Record<Tone, string> = {
  accent: "bg-accent",
  success: "bg-success",
  warn: "bg-warn",
  danger: "bg-danger",
  legendary: "bg-[#f5c518]",
};

/**
 * Determinate progress bar (`role="progressbar"` with aria values).
 * Use for XP, skill levels, achievement progress, upload state.
 */
export function ProgressBar({
  value,
  max = 100,
  label,
  tone = "accent",
  showValue = false,
  valueLabel,
  className,
  barClassName,
}: {
  value: number;
  max?: number;
  label?: string;
  tone?: Tone;
  showValue?: boolean;
  /** Overrides the default `value/max` readout (e.g. "9,420 XP"). */
  valueLabel?: string;
  className?: string;
  barClassName?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cn("w-full", className)}>
      {label || showValue ? (
        <div className="mb-1 flex items-baseline justify-between gap-2">
          {label ? <span className="telemetry text-muted">{label}</span> : <span />}
          {showValue ? (
            <span className="telemetry text-text">{valueLabel ?? `${value}/${max}`}</span>
          ) : null}
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
        className="h-2 w-full overflow-hidden rounded-full border border-border bg-bg-elevated"
      >
        <div
          className={cn("h-full rounded-full transition-[width] duration-500", TONES[tone], barClassName)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/** Five-pip skill level meter (Skill Tree, plan §9.4). */
export function LevelPips({
  level,
  max = 5,
  label,
  className,
}: {
  level: number;
  max?: number;
  label: string;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={`${label}: level ${level} of ${max}`}
      className={cn("flex items-center gap-1", className)}
    >
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className={cn(
            "h-2 w-4 rounded-sm border",
            i < level ? "border-accent bg-accent" : "border-border bg-bg-elevated",
          )}
        />
      ))}
    </span>
  );
}
