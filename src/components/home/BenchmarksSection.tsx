import { getProjects, getSiteConfig } from "@/lib/content";
import { SectionHeader } from "@/components/ui";

const TOP_N = 8;

/**
 * Performance benchmarks (plan §9.7): a pure-CSS horizontal bar chart of the
 * top technologies by `projects[].tech` frequency plus section copy. No
 * chart library, no hardcoded numbers — computed from the catalogue at
 * build time so it can never drift from what is actually in the library.
 */
export function BenchmarksSection() {
  const site = getSiteConfig();
  const projects = getProjects();

  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const tech of project.tech) counts.set(tech, (counts.get(tech) ?? 0) + 1);
  }
  const top = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, TOP_N);

  if (top.length === 0) return null;
  const max = top[0][1];

  return (
    <section
      id="benchmarks"
      aria-labelledby="benchmarks-heading"
      className="cv-skip mx-auto max-w-[1440px] px-4 py-12 md:px-6 lg:px-10"
    >
      <SectionHeader
        id="benchmarks-heading"
        title={site.sectionTitles.stats}
        kicker="// Stack telemetry"
        telemetry={`${counts.size} unique technologies`}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            The stack behind the library — ranked by how often each technology
            ships in a project. Every bar is computed from the catalogue at
            build time, so it always matches what is actually deployed.
          </p>
          <p className="telemetry mt-4 text-muted">
            Top {top.length} of {counts.size} · sampled across {projects.length}{" "}
            {projects.length === 1 ? "title" : "titles"}
          </p>
        </div>

        <ul className="space-y-2.5">
          {top.map(([tech, n]) => (
            <li
              key={tech}
              className="grid grid-cols-[minmax(5rem,9rem)_minmax(0,1fr)_2rem] items-center gap-3"
            >
              <span className="truncate text-sm font-semibold text-text" title={tech}>
                {tech}
              </span>
              <span
                role="img"
                aria-label={`${tech}: used in ${n} of ${projects.length} projects`}
                className="h-3 overflow-hidden rounded-sm border border-border bg-bg-elevated"
              >
                <span
                  aria-hidden
                  className="block h-full bg-accent"
                  style={{ width: `${Math.round((n / max) * 100)}%` }}
                />
              </span>
              <span className="telemetry text-right text-muted">{n}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
