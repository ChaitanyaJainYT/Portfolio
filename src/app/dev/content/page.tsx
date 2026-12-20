import { Badge, Card, CardBody, CardHeader, EmptyState, SectionHeader, StatusPill } from "@/components/ui";
import { Table } from "@/components/ui/Table";
import {
  getActivity,
  getAllProjects,
  getAchievements,
  getContentWarnings,
  getProfile,
  getProjects,
  getSkills,
  getSiteConfig,
  getTimeline,
} from "@/lib/content";

export const metadata = {
  title: "Content Debug",
  robots: { index: false, follow: false },
};

const isDev = process.env.NODE_ENV === "development";

/** Dev-only content debug page — excluded from the production export (decision D11). */
export default function DevContentPage() {
  if (!isDev) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-10 md:px-6 lg:px-10">
        <SectionHeader title="Not Available" kicker="Dev / Content" telemetry="Production" />
        <EmptyState
          title="Dev-only page"
          description="This debug view only exists on the dev server (npm run dev)."
        />
      </div>
    );
  }

  const site = getSiteConfig();
  const profile = getProfile();
  const projects = getAllProjects();
  const visible = getProjects();
  const skills = getSkills();
  const timeline = getTimeline();
  const achievements = getAchievements();
  const activity = getActivity();
  const warnings = getContentWarnings();

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-10 md:px-6 lg:px-10">
      <SectionHeader
        title="Content Debug"
        kicker="Dev / Content"
        telemetry={`${visible.length}/${projects.length} projects · ${warnings.length} warnings`}
      />

      {/* ---------------------------------------------------- Loader stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Projects (visible)", value: `${visible.length} / ${projects.length}` },
          { label: "Skill groups", value: `${skills.groups.length} (${skills.groups.reduce((n, g) => n + g.skills.length, 0)} skills)` },
          { label: "Timeline entries", value: String(timeline.items.length) },
          { label: "Achievements", value: `${achievements.items.filter((a) => a.unlocked).length} unlocked / ${achievements.items.length}` },
          { label: "Activity items", value: String(activity.items.length) },
          { label: "Sections on", value: Object.values(site.sections).filter(Boolean).length + " / " + Object.keys(site.sections).length },
          { label: "Profile rank", value: profile.rank ?? "—" },
          { label: "Default theme", value: site.defaultTheme },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardBody>
              <p className="font-display text-lg font-bold text-accent">{stat.value}</p>
              <p className="telemetry text-muted">{stat.label}</p>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* -------------------------------------------------------- Warnings */}
      <Card>
        <CardHeader
          title={`Warnings (${warnings.length})`}
          action={<Badge tone={warnings.length === 0 ? "success" : "warn"}>{warnings.length === 0 ? "clean" : "review"}</Badge>}
        />
        <CardBody className="p-0">
          {warnings.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted">No warnings — content is clean.</p>
          ) : (
            <ul className="divide-y divide-border/60">
              {warnings.map((warning) => (
                <li key={warning} className="px-4 py-2.5 text-xs text-warn">
                  {warning}
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>

      {/* -------------------------------------------------------- Projects */}
      <Card>
        <CardHeader title="All projects (library order, hidden included)" />
        <CardBody className="p-0">
          <Table
            caption="All loaded projects"
            columns={[
              { key: "title", header: "Title" },
              { key: "slug", header: "Slug", className: "telemetry text-muted" },
              {
                key: "status",
                header: "Status",
                render: (r) => <StatusPill status={r.status} />,
              },
              {
                key: "flags",
                header: "Flags",
                render: (r) => (
                  <span className="flex flex-wrap gap-1">
                    {r.pinned ? <Badge tone="accent">pinned</Badge> : null}
                    {r.featured ? <Badge tone="rare">featured{r.featuredOrder ? ` #${r.featuredOrder}` : ""}</Badge> : null}
                    {r.confidential ? <Badge tone="epic">NDA</Badge> : null}
                    {r.hidden ? <Badge tone="warn">hidden</Badge> : null}
                  </span>
                ),
              },
              { key: "tech", header: "Tech", render: (r) => r.tech.join(", "), hideBelow: "md" },
              { key: "duration", header: "Duration", hideBelow: "lg" },
              {
                key: "assets",
                header: "Assets",
                align: "right",
                render: (r) => `${r.cover ? "cover" : "—"} · ${r.screenshots.length} shots`,
                hideBelow: "sm",
              },
            ]}
            rows={projects}
            rowKey={(r) => r.slug}
          />
        </CardBody>
      </Card>

      {/* ----------------------------------------------------- Project detail */}
      <Card>
        <CardHeader title="Derived fields (normalization spot-check)" />
        <CardBody className="p-0">
          <Table
            caption="Derived fields per project"
            columns={[
              { key: "title", header: "Title" },
              {
                key: "tagline",
                header: "Tagline (derived if omitted)",
                render: (r) => <span className="text-muted">{r.tagline}</span>,
              },
              {
                key: "longDescription",
                header: "Long desc",
                align: "right",
                render: (r) => `${r.longDescription.length} para`,
                hideBelow: "sm",
              },
              {
                key: "achievements",
                header: "Achievements",
                align: "right",
                render: (r) => r.achievements.length,
              },
              {
                key: "related",
                header: "Related",
                align: "right",
                render: (r) => (r.related.length > 0 ? r.related.join(", ") : "—"),
                hideBelow: "md",
              },
            ]}
            rows={projects}
            rowKey={(r) => r.slug}
          />
        </CardBody>
      </Card>
    </div>
  );
}
