import { Check, Lock } from "lucide-react";
import { Badge, ProgressBar, ScrollReveal } from "@/components/ui";
import { cn, formatMonth } from "@/lib/utils";
import type { Achievement, Rarity } from "@/types";

/** Rarity → Badge tone ("common" maps to the neutral tone). */
function rarityTone(rarity: Rarity) {
  return rarity === "common" ? "default" : rarity;
}

/**
 * Achievement showcase (plan §9.4, mockup §5): trophy progress bar plus a
 * rarity-chipped grid. Unlocked entries show the unlock date; locked ones
 * are dashed with their progress bar (or "Locked" when no progress is set).
 * Presentational on purpose — callers pass `achievements.items` so the same
 * component renders inside the home tab panel and on /about.
 */
export function Achievements({
  items,
  showProgress = true,
}: {
  items: Achievement[];
  showProgress?: boolean;
}) {
  if (items.length === 0) return null;
  const unlocked = items.filter((a) => a.unlocked).length;

  return (
    <div>
      {showProgress ? (
        <div className="mb-5 max-w-xl">
          <ProgressBar
            value={unlocked}
            max={items.length}
            tone="legendary"
            label="Trophy progress"
            showValue
            valueLabel={`${unlocked} of ${items.length} unlocked`}
          />
        </div>
      ) : null}

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((a, i) => (
          <ScrollReveal
            key={a.title}
            as="li"
            delay={Math.min(i, 7) * 0.05}
            className="h-full"
          >
            <article
              className={cn(
                "flex h-full flex-col rounded-lg border p-4",
                a.unlocked
                  ? "border-border bg-surface"
                  : "border-dashed border-border bg-bg-elevated",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-2xl leading-none" aria-hidden>
                  {a.icon}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge tone={rarityTone(a.rarity)} className="uppercase">
                    {a.rarity}
                  </Badge>
                  <span className="sr-only">{a.unlocked ? "Unlocked" : "Locked"}</span>
                  {a.unlocked ? (
                    <Check className="h-4 w-4 text-success" aria-hidden />
                  ) : (
                    <Lock className="h-4 w-4 text-muted" aria-hidden />
                  )}
                </div>
              </div>

              <h3 className="mt-3 font-display text-sm font-bold uppercase tracking-wide text-text">
                {a.title}
              </h3>
              {a.description ? (
                <p className="mt-1 flex-1 text-xs leading-relaxed text-muted">{a.description}</p>
              ) : (
                <span className="flex-1" />
              )}

              <div className="mt-3">
                {a.unlocked ? (
                  <p className="telemetry text-success">
                    {a.unlockedDate ? `Unlocked · ${formatMonth(a.unlockedDate)}` : "Unlocked"}
                  </p>
                ) : a.progress != null ? (
                  <ProgressBar
                    value={a.progress}
                    tone="warn"
                    label="Progress"
                    showValue
                    valueLabel={`${a.progress}%`}
                  />
                ) : (
                  <p className="telemetry text-muted">Locked</p>
                )}
              </div>
            </article>
          </ScrollReveal>
        ))}
      </ul>
    </div>
  );
}
