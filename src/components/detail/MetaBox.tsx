import Link from "next/link";
import type { ReactNode } from "react";
import { BookOpen, ExternalLink, ShieldAlert, Star } from "lucide-react";
import type { NormalizedProject } from "@/lib/schemas";
import { getProfile, getProfileAvatar } from "@/lib/content";
import { getCategoryStyle } from "@/lib/categories";
import { withBase } from "@/lib/paths";
import { formatMonthRange } from "@/lib/utils";
import { CoverArt } from "@/components/art/CoverArt";
import { Button, GitHubIcon, StatusPill } from "@/components/ui";

/**
 * Launcher capsule deck (plan §11.2 / Stitch "purchase box"): capsule art
 * with the `h1`, pitch, impact stars, metadata matrix (rows omitted when
 * empty, plan §11.2), category chips, CTA buttons and the author strip.
 * Sticky on desktop, stacked under the media stage on mobile.
 */
export function MetaBox({ project }: { project: NormalizedProject }) {
  const profile = getProfile();
  const avatar = getProfileAvatar();

  const rows: Array<{ label: string; value: ReactNode }> = [
    {
      label: "Status / Build",
      value: (
        <span className="inline-flex items-center gap-2">
          <StatusPill status={project.status} />
          {project.version ? <span className="text-text">{project.version}</span> : null}
        </span>
      ),
    },
    ...(project.role
      ? [{ label: "Role", value: <span className="text-text">{project.role}</span> }]
      : []),
    {
      label: "Duration",
      value: (
        <span className="text-text">
          {formatMonthRange(project.startDate, project.endDate)} · {project.duration}
        </span>
      ),
    },
    ...(project.playtime
      ? [{ label: "Playtime", value: <span className="text-accent">{project.playtime}</span> }]
      : []),
    {
      label: "Impact",
      value: (
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="flex">
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${i < project.impactScore ? "fill-warn text-warn" : "text-border"}`}
              />
            ))}
          </span>
          <span className="text-text">
            {project.impactScore}.0 / 5.0
            <span className="sr-only"> impact rating</span>
          </span>
        </span>
      ),
    },
  ];

  const ctas: ReactNode[] = [];
  if (!project.confidential && project.demo) {
    ctas.push(
      <Button key="demo" href={project.demo} external className="w-full">
        <ExternalLink className="h-4 w-4" aria-hidden />
        Launch live demo
      </Button>,
    );
  }
  if (!project.confidential && project.repo) {
    ctas.push(
      <Button key="repo" href={project.repo} external variant="secondary" className="w-full">
        <GitHubIcon className="h-4 w-4" aria-hidden />
        Inspect repository
      </Button>,
    );
  }
  for (const link of project.links) {
    ctas.push(
      <Button key={link.url} href={link.url} external variant="ghost" className="w-full">
        <BookOpen className="h-4 w-4" aria-hidden />
        {link.label}
      </Button>,
    );
  }

  return (
    <aside className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 shadow-xl lg:sticky lg:top-20">
      {/* Capsule art header — the page h1 lives here (mockup style) */}
      <div className="relative aspect-[21/9] overflow-hidden rounded border border-border bg-bg-elevated">
        {project.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={withBase(project.cover)}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <CoverArt
            title={project.title}
            variant="capsule"
            category={project.categories[0]}
            status={project.status}
            hideTitle
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
        <h1 className="absolute inset-x-3 bottom-2 font-display text-lg font-bold uppercase leading-tight tracking-wide text-text drop-shadow sm:text-xl">
          {project.title}
        </h1>
      </div>

      <p className="text-sm leading-relaxed text-muted">{project.description}</p>

      {/* Metadata matrix — every row is omitted when its value is empty */}
      <dl className="flex flex-col rounded border border-border bg-bg-elevated px-3 py-1">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 py-1.5">
            <dt className="telemetry shrink-0 uppercase text-muted">{row.label}</dt>
            <dd className="text-right text-sm">{row.value}</dd>
          </div>
        ))}
      </dl>

      {/* Categories / genres → filtered library */}
      <div className="flex flex-wrap gap-1.5">
        {project.categories.map((name) => {
          const { Icon } = getCategoryStyle(name);
          return (
            <Link
              key={name}
              href={`/projects/?cat=${encodeURIComponent(name)}`}
              className="telemetry inline-flex items-center gap-1.5 rounded border border-border bg-bg-elevated px-2 py-1 text-muted transition-colors hover:border-accent/60 hover:text-accent"
            >
              <Icon className="h-3.5 w-3.5" aria-hidden />
              {name}
            </Link>
          );
        })}
      </div>

      {/* CTAs — missing links are simply not rendered */}
      {project.confidential ? (
        <p className="telemetry flex items-start gap-2 rounded border border-warn/40 bg-warn/10 p-3 text-warn">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Enterprise project — source and demo under NDA.
        </p>
      ) : null}
      {ctas.length > 0 ? <div className="flex flex-col gap-2">{ctas}</div> : null}

      {/* Author strip */}
      <div className="flex items-center justify-between gap-3 rounded border border-border bg-bg-elevated p-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-accent/50 bg-surface">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={withBase(avatar)} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="font-display text-sm font-bold text-accent">
                {profile.name.slice(0, 1)}
              </span>
            )}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-display text-sm font-bold uppercase tracking-wide text-text">
              {`${profile.handle} // ${profile.rank ?? "Architect"}`}
            </span>
            <span className="truncate text-xs text-muted">{profile.headline}</span>
          </span>
        </div>
        <Link
          href="/about/"
          className="telemetry shrink-0 text-accent underline-offset-2 hover:underline"
        >
          Connect
        </Link>
      </div>
    </aside>
  );
}
