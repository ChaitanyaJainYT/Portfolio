import { Badge } from "@/components/ui";
import type { NormalizedAchievement } from "@/lib/schemas";

/** Rarity → Badge tone ("common" maps to the neutral tone). */
function tone(rarity: NormalizedAchievement["rarity"]) {
  return rarity === "common" ? "default" : rarity;
}

/**
 * Achievements grid (plan §11.6): icon + title + optional description
 * with rarity styling. Hidden when the project has none.
 */
export function Achievements({ items }: { items: NormalizedAchievement[] }) {
  if (items.length === 0) return null;

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((a) => (
        <li
          key={a.title}
          className="flex items-start gap-3 rounded-lg border border-border bg-surface p-3"
        >
          <span aria-hidden className="text-xl leading-none">
            {a.icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold text-text">{a.title}</p>
            {a.description ? (
              <p className="mt-0.5 text-xs leading-relaxed text-muted">{a.description}</p>
            ) : null}
          </div>
          <Badge tone={tone(a.rarity)} className="shrink-0 uppercase">
            {a.rarity}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
