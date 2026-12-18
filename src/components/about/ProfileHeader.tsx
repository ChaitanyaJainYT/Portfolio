import { Download, Mail, MapPin, Star } from "lucide-react";
import { getProfile, getSiteConfig, getStats } from "@/lib/content";
import { Badge, Button, Card, GitHubIcon } from "@/components/ui";
import { HexAvatar } from "@/components/home/HexAvatar";

/**
 * Player identity header (plan §12, Stitch profile screen §1): hex avatar
 * with level chip, handle as the page's `h1`, tagline + bio, a HUD stats
 * quad (rank / quests / playtime / contributions) and the resume, contact
 * and GitHub quick actions. Every value comes from profile.json or the
 * computed stats — nothing is hardcoded here.
 */
export function ProfileHeader() {
  const profile = getProfile();
  const site = getSiteConfig();
  const stats = getStats();
  const github = profile.socials.find((s) => s.type.toLowerCase() === "github");

  const quad: { label: string; value: string }[] = [];
  if (profile.rank) quad.push({ label: "Rank", value: profile.rank });
  quad.push({ label: "Quests", value: `${stats.projectsBuilt} cleared` });
  if (stats.yearsExperience != null) {
    quad.push({ label: "Playtime", value: `${stats.yearsExperience}+ yrs` });
  }
  if (stats.contributions != null) {
    quad.push({ label: "Mana / repo", value: stats.contributions.toLocaleString() });
  } else if (stats.technologies > 0) {
    quad.push({ label: "Tech stacked", value: String(stats.technologies) });
  }

  return (
    <Card className="overflow-hidden">
      {/* Telemetry rail */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border px-4 py-2.5">
        <span className="telemetry flex items-center gap-1.5 text-success">
          <span aria-hidden className="inline-block h-1.5 w-1.5 rounded-full bg-success" />
          Profile online
        </span>
        <span className="telemetry flex items-center gap-3 text-muted">
          <span>{profile.name}</span>
          {profile.location ? (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" aria-hidden />
              {profile.location}
            </span>
          ) : null}
        </span>
      </div>

      <div className="grid gap-6 p-5 md:grid-cols-[auto_1fr] md:p-6">
        {/* Avatar column */}
        <div className="flex flex-col items-center gap-3 md:items-start">
          <div className="relative inline-block">
            <HexAvatar size={132} />
            {stats.yearsExperience != null ? (
              <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 rounded border border-accent bg-accent px-2 py-0.5 font-display text-xs font-bold text-bg shadow-[0_0_12px_var(--glow)]">
                LV {stats.yearsExperience}
              </span>
            ) : null}
          </div>
          {profile.rank ? (
            <Badge tone="legendary" className="mt-1">
              <Star className="h-3 w-3" aria-hidden />
              {profile.rank}
            </Badge>
          ) : null}
        </div>

        {/* Identity + HUD */}
        <div className="min-w-0">
          <p className="telemetry text-accent">{"// Primary directives"}</p>
          <h1 className="mt-1 font-display text-3xl font-bold uppercase tracking-wide text-text sm:text-4xl">
            {profile.handle}
          </h1>
          <p className="mt-1.5 font-semibold text-text">{profile.headline}</p>

          {profile.bio && profile.bio.length > 0 ? (
            <div className="mt-3 max-w-3xl space-y-2 text-sm leading-relaxed text-muted">
              {profile.bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          ) : null}

          {quad.length > 0 ? (
            <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {quad.map(({ label, value }) => (
                <div
                  key={label}
                  className="min-w-0 rounded border border-border bg-bg-elevated px-3 py-2"
                >
                  <dt className="telemetry truncate text-muted">{label}</dt>
                  <dd className="mt-0.5 truncate font-display text-sm font-bold text-text sm:text-base">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-3">
            {profile.resume ? (
              <Button href={profile.resume} download>
                <Download className="h-4 w-4" aria-hidden />
                Resume (PDF)
              </Button>
            ) : null}
            {site.sections.contact ? (
              <Button href="#contact" variant="secondary">
                <Mail className="h-4 w-4" aria-hidden />
                Join co-op lobby
              </Button>
            ) : null}
            {github ? (
              <Button href={github.url} variant="ghost" external>
                <GitHubIcon className="h-4 w-4" aria-hidden />
                GitHub profile
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  );
}
