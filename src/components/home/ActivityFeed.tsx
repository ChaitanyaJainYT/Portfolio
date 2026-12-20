import Link from "next/link";
import { ArrowRight, Rocket, Sparkles } from "lucide-react";
import { getActivity, getProjects, getSiteConfig } from "@/lib/content";
import { Badge, ScrollReveal, SectionHeader } from "@/components/ui";
import { relativeDate } from "@/lib/utils";

/**
 * Recent releases feed (plan §9.5): activity.json as a vertical launcher
 * feed — icon, title, optional version badge, relative date ("2 weeks ago")
 * and a deep link when the entry resolves to a visible project. Dates are
 * relative at build time (static export), refreshing on every deploy.
 */
export function ActivityFeed() {
  const site = getSiteConfig();
  const items = getActivity().items;
  if (items.length === 0) return null;

  const projects = getProjects();

  return (
    <section
      id="activity"
      aria-labelledby="activity-heading"
      className="cv-skip mx-auto max-w-[1440px] px-4 py-12 md:px-6 lg:px-10"
    >
      <SectionHeader
        id="activity-heading"
        title={site.sectionTitles.activity}
        kicker="// Commit feed"
        telemetry={`${items.length} entries`}
      />

      <ol className="relative ml-1 space-y-4 border-l border-border pl-6">
        {items.map((item, i) => {
          const project = item.project
            ? projects.find((p) => p.slug === item.project)
            : undefined;
          const Icon = item.version ? Rocket : Sparkles;
          return (
            <ScrollReveal
              key={`${item.date}-${item.title}`}
              as="li"
              delay={Math.min(i, 5) * 0.05}
              className="relative"
            >
              <span
                aria-hidden
                className="absolute -left-[30px] top-4 h-2.5 w-2.5 rounded-full border-2 border-accent bg-bg"
              />
              <article className="rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent/40">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    aria-hidden
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-accent/30 bg-accent/10 text-accent"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="min-w-0 flex-1 font-display text-sm font-bold uppercase tracking-wide text-text">
                    {item.title}
                  </h3>
                  {item.version ? <Badge tone="accent">{item.version}</Badge> : null}
                  <time className="telemetry shrink-0 text-muted" dateTime={item.date}>
                    {relativeDate(item.date)}
                  </time>
                </div>
                {item.description ? (
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
                ) : null}
                {project ? (
                  <Link
                    href={`/projects/${project.slug}/`}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                  >
                    {project.title}
                    <ArrowRight className="h-3 w-3" aria-hidden />
                  </Link>
                ) : null}
              </article>
            </ScrollReveal>
          );
        })}
      </ol>
    </section>
  );
}
