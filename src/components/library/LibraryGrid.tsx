import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays, ChevronRight, Clock, Star } from "lucide-react";
import type { NormalizedProject } from "@/lib/schemas";
import { withBase } from "@/lib/paths";
import { formatMonthRange } from "@/lib/utils";
import { CoverArt } from "@/components/art/CoverArt";
import { StatusPill } from "@/components/ui";
import { GameTile } from "./GameTile";
import type { ViewMode } from "@/lib/library-filter";

/** Layout choreography is skipped above this many items (plan §10). */
const MAX_ANIMATED_ITEMS = 40;

/**
 * Result area for the library (plan §10): grid reuses the shared
 * `GameTile`, list shows wide rows with dates/impact, compact shows dense
 * thumbnail rows. Framer `layout` animates reorders — disabled under
 * reduced motion and above 40 items.
 */
export function LibraryGrid({
  projects,
  view,
}: {
  projects: NormalizedProject[];
  view: ViewMode;
}) {
  const reduce = useReducedMotion();
  const animate = !reduce && projects.length <= MAX_ANIMATED_ITEMS;

  if (view === "grid") {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((p) => (
          <motion.div key={p.slug} layout={animate} className="h-full">
            <GameTile project={p} />
          </motion.div>
        ))}
      </div>
    );
  }

  if (view === "list") {
    return (
      <div className="flex flex-col gap-3">
        {projects.map((p) => (
          <motion.div key={p.slug} layout={animate}>
            <ListRow project={p} />
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {projects.map((p) => (
        <motion.div key={p.slug} layout={animate}>
          <CompactRow project={p} />
        </motion.div>
      ))}
    </div>
  );
}

/** Cover image or deterministic placeholder art (D2). */
function Thumb({
  project,
  className,
  variant = "shot",
}: {
  project: NormalizedProject;
  className: string;
  variant?: "shot" | "capsule";
}) {
  return (
    <span className={className}>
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
          variant={variant}
          category={project.categories[0]}
          status={project.status}
        />
      )}
    </span>
  );
}

/** List view: wide row — cover, title, tagline, dates, impact, tech. */
function ListRow({ project }: { project: NormalizedProject }) {
  const detailsHref = `/projects/${project.slug}/`;
  const chips = project.tech.slice(0, 4);
  const extra = project.tech.length - chips.length;

  return (
    <Link
      href={detailsHref}
      className="group flex gap-3 rounded-lg border border-border bg-surface p-3 transition-colors hover:border-accent/50 hover:bg-bg-elevated sm:gap-4"
    >
      <Thumb
        project={project}
        className="relative block h-16 w-28 shrink-0 overflow-hidden rounded border border-border bg-bg-elevated sm:h-20 sm:w-40"
      />

      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate font-display text-sm font-bold uppercase tracking-wide text-text group-hover:text-accent">
            {project.title}
          </span>
          <StatusPill status={project.status} />
          {project.version ? (
            <span className="telemetry text-muted">
              {project.version.startsWith("v") ? project.version : `v${project.version}`}
            </span>
          ) : null}
        </span>

        <span className="mt-0.5 line-clamp-1 text-xs leading-relaxed text-muted">
          {project.tagline}
        </span>

        <span className="telemetry mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-3 w-3" aria-hidden />
            {formatMonthRange(project.startDate, project.endDate)}
          </span>
          {project.playtime ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden />
              {project.playtime}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1 text-warn">
            <Star className="h-3 w-3 fill-warn" aria-hidden />
            {project.impactScore}
            <span className="sr-only"> impact rating</span>
          </span>
        </span>

        <span className="mt-1.5 flex flex-wrap gap-1">
          {chips.map((t) => (
            <span
              key={t}
              className="telemetry rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-muted"
            >
              {t}
            </span>
          ))}
          {extra > 0 ? (
            <span className="telemetry rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-muted">
              +{extra}
            </span>
          ) : null}
        </span>
      </span>

      <ChevronRight
        className="h-4 w-4 shrink-0 self-center text-muted group-hover:text-accent"
        aria-hidden
      />
    </Link>
  );
}

/** Compact view: dense thumbnail rows. */
function CompactRow({ project }: { project: NormalizedProject }) {
  return (
    <Link
      href={`/projects/${project.slug}/`}
      className="group flex items-center gap-3 rounded border border-border bg-surface p-2 transition-colors hover:border-accent/50 hover:bg-bg-elevated"
    >
      <Thumb
        project={project}
        variant="capsule"
        className="block h-10 w-20 shrink-0 overflow-hidden rounded border border-border bg-bg-elevated"
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-xs font-bold uppercase tracking-wide text-text group-hover:text-accent">
          {project.title}
        </span>
        <span className="telemetry block truncate text-muted">
          {[project.categories[0], project.status].filter(Boolean).join(" · ")}
        </span>
      </span>
      <span className="telemetry flex shrink-0 items-center gap-1 text-warn">
        <Star className="h-3 w-3 fill-warn" aria-hidden />
        {project.impactScore}
        <span className="sr-only"> impact rating</span>
      </span>
    </Link>
  );
}
