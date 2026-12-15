import { Star, Trophy } from "lucide-react";
import { getProfile, getStats } from "@/lib/content";
import { Badge, Card, ProgressBar } from "@/components/ui";
import { HexAvatar } from "./HexAvatar";

/**
 * Player card (plan §9.1 right column): hex avatar, rank chip, XP bar,
 * loadout grid, titles-deployed footer. All values from profile.json;
 * titles-deployed falls back to the computed project count.
 */
export function ProfileCard() {
  const profile = getProfile();
  const stats = getStats();
  const xp = profile.xp;
  const loadout = profile.loadout ?? [];

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <span className="telemetry text-accent">Player Card</span>
        <span className="telemetry text-muted">{profile.location ?? "Local"}</span>
      </div>

      <div className="flex items-center gap-4 p-4">
        <HexAvatar size={84} />
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold uppercase tracking-wide">
            {profile.name}
          </p>
          <p className="telemetry truncate text-muted">{profile.handle}</p>
          {profile.rank ? (
            <Badge tone="legendary" className="mt-2">
              <Star className="h-3 w-3" aria-hidden />
              {profile.rank}
            </Badge>
          ) : null}
        </div>
      </div>

      {xp ? (
        <div className="px-4 pb-4">
          <ProgressBar
            label="XP"
            value={xp.current}
            max={xp.max}
            tone="legendary"
            showValue
            valueLabel={`${xp.current.toLocaleString()} / ${xp.max.toLocaleString()}`}
          />
          {xp.nextLabel ? (
            <p className="telemetry mt-1.5 text-muted">{xp.nextLabel}</p>
          ) : null}
        </div>
      ) : null}

      {loadout.length > 0 ? (
        <div className="border-t border-border px-4 py-3">
          <p className="telemetry mb-2 text-muted">Loadout</p>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5">
            {loadout.map((item) => (
              <div key={item.label} className="min-w-0">
                <dt className="telemetry truncate text-muted">{item.label}</dt>
                <dd className="truncate text-xs font-semibold text-text" title={item.value}>
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      <div className="flex items-center justify-between border-t border-border px-4 py-2.5">
        <span className="telemetry flex items-center gap-1.5 text-muted">
          <Trophy className="h-3.5 w-3.5" aria-hidden />
          Titles deployed
        </span>
        <span className="telemetry text-success">{stats.projectsBuilt}</span>
      </div>
    </Card>
  );
}
