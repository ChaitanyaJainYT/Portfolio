import Link from "next/link";
import { ExternalLink, Star } from "lucide-react";
import type { NormalizedProject } from "@/lib/schemas";
import { getCategoryStyle } from "@/lib/categories";
import { withBase } from "@/lib/paths";
import { CoverArt } from "@/components/art/CoverArt";
import { Button, StatusPill, Tooltip } from "@/components/ui";

/**
 * Game capsule tile (plan §9.3) — shared by the home Library Preview and
 * the full library grid (Phase 4). Content always visible below the cover
 * (mockup style, D12); hover adds a media-gated lift/scale/glow only.
 *
 * The whole tile is clickable via a stretched link layer; the action row
 * sits above it (`relative z-10`) so LAUNCH / VIEW DETAILS stay independent.
 */
export function GameTile({ project }: { project: NormalizedProject }) {
  const { Icon } = getCategoryStyle(project.categories[0]);
  const chips = project.tech.slice(0, 3);
  const extraTech = project.tech.length - chips.length;
  const launchHint = project.confidential ? "Enterprise / NDA" : "Source only";
  const detailsHref = `/projects/${project.slug}/`;

  return (
    <article className="game-tile group relative flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface bevel">
      {/* Cover art */}
      <div className="relative aspect-[460/215] overflow-hidden border-b border-border bg-bg-elevated">
        <div className="game-tile__cover h-full w-full">
          {project.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={withBase(project.cover)}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <CoverArt
              title={project.title}
              variant="capsule"
              category={project.categories[0]}
              status={project.status}
            />
          )}
        </div>

        {/* Top-left: status + version */}
        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          <StatusPill status={project.status} className="bg-bg/85 backdrop-blur" />
          {project.version ? (
            <span className="telemetry rounded border border-border bg-bg/85 px-1.5 py-0.5 text-muted backdrop-blur">
              {project.version.startsWith("v") ? project.version : `v${project.version}`}
            </span>
          ) : null}
        </div>

        {/* Top-right: impact rating */}
        <span className="absolute right-2 top-2 flex items-center gap-1 rounded border border-border bg-bg/85 px-1.5 py-0.5 backdrop-blur">
          <Star className="h-3 w-3 fill-warn text-warn" aria-hidden />
          <span className="telemetry text-text">{project.impactScore}</span>
          <span className="sr-only">impact rating {project.impactScore} of 5</span>
        </span>

        {/* Bottom-left: category */}
        <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded border border-border bg-bg/85 px-1.5 py-0.5 backdrop-blur">
          <Icon className="h-3.5 w-3.5 text-accent" aria-hidden />
          <span className="telemetry text-muted">{project.categories[0]}</span>
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="line-clamp-1 font-display text-sm font-bold uppercase tracking-wide text-text">
          {project.title}
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-muted">{project.tagline}</p>

        {chips.length > 0 ? (
          <ul className="flex flex-wrap gap-1">
            {chips.map((tech) => (
              <li
                key={tech}
                className="telemetry rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-muted"
              >
                {tech}
              </li>
            ))}
            {extraTech > 0 ? (
              <li className="telemetry rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-muted">
                +{extraTech}
              </li>
            ) : null}
          </ul>
        ) : null}

        {/* z-10 keeps the action row above the stretched link (z-[1]) —
            without it the overlay covers LAUNCH and every click opens the
            detail page instead of the demo. */}
        <div className="relative z-10 mt-auto flex items-center justify-between gap-2 pt-1">
          {project.demo ? (
            <Button
              href={project.demo}
              external
              size="sm"
              aria-label={`Launch ${project.title} (opens in a new tab)`}
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              Launch
            </Button>
          ) : (
            <Tooltip label={launchHint}>
              <span
                tabIndex={0}
                aria-label={`Launch unavailable — ${launchHint}`}
                className="inline-flex min-h-[36px] cursor-not-allowed items-center justify-center gap-2 rounded border border-border bg-bg-elevated px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-muted"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                Launch
              </span>
            </Tooltip>
          )}

          <Link
            href={detailsHref}
            aria-label={`View details: ${project.title}`}
            className="relative z-10 inline-flex min-h-[36px] items-center rounded border border-accent/60 bg-bg-elevated px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-text transition-colors hover:border-accent hover:text-accent"
          >
            View Details
          </Link>
        </div>
      </div>

      {/* Stretched link: whole tile navigates to the detail page */}
      <Link
        href={detailsHref}
        tabIndex={-1}
        aria-hidden
        className="absolute inset-0 z-[1]"
      />
    </article>
  );
}
