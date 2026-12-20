import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, getProjects } from "@/lib/content";
import type { NormalizedProject } from "@/lib/schemas";
import { absoluteUrl } from "@/lib/paths";
import { Breadcrumb } from "@/components/detail/Breadcrumb";
import { MediaStage } from "@/components/detail/MediaStage";
import { MetaBox } from "@/components/detail/MetaBox";
import { MetricTiles } from "@/components/detail/MetricTiles";
import { DiagramStrip } from "@/components/detail/DiagramStrip";
import { Achievements } from "@/components/detail/Achievements";
import { PrevNextNav } from "@/components/detail/PrevNextNav";
import { GameTile } from "@/components/library/GameTile";
import { SectionHeader } from "@/components/ui";

/**
 * Project detail (plan §11, Stitch `game_detail`): breadcrumb → media
 * theater + launcher capsule deck → metrics → about/diagram + tech stack
 * → achievements → more like this → prev/next. The `h1` sits on the
 * capsule art (mockup style); all content comes from the Zod-validated
 * loader, and optional blocks (diagram, metrics, achievements, related)
 * disappear when their data is absent.
 */

/** Related titles: `related` slugs first, then tag/tech/category overlap (plan §11.8). */
function pickRelated(project: NormalizedProject, all: NormalizedProject[]): NormalizedProject[] {
  const out: NormalizedProject[] = [];
  const seen = new Set([project.slug]);

  for (const slug of project.related) {
    const p = all.find((x) => x.slug === slug);
    if (p && !seen.has(p.slug)) {
      out.push(p);
      seen.add(p.slug);
    }
  }

  if (out.length < 3) {
    const scored = all
      .filter((p) => !seen.has(p.slug))
      .map((p) => ({
        p,
        score:
          p.tech.filter((t) => project.tech.includes(t)).length +
          p.tags.filter((t) => project.tags.includes(t)).length +
          p.categories.filter((c) => project.categories.includes(c)).length,
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.p.impactScore - a.p.impactScore);
    for (const { p } of scored) {
      if (out.length >= 4) break;
      out.push(p);
      seen.add(p.slug);
    }
  }

  return out.slice(0, 4);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  /* Sharing image (plan §17): pre-generated per-project card from
     scripts/generate-og.mjs — hero/cover only win if a real image lands
     in content later. Always set, so twitter/OG never fall back to the
     site default card. */
  const image = project.hero ?? project.cover ?? `/og/${project.slug}.png`;
  return {
    title: project.title,
    description: project.tagline || project.description,
    alternates: { canonical: absoluteUrl(`/projects/${project.slug}/`) },
    openGraph: {
      type: "article",
      title: project.title,
      description: project.tagline || project.description,
      url: absoluteUrl(`/projects/${project.slug}/`),
      images: [absoluteUrl(image)],
    },
    twitter: { card: "summary_large_image" as const, images: [absoluteUrl(image)] },
  };
}

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const all = getProjects();
  const index = all.findIndex((p) => p.slug === project.slug);
  const prev = index > 0 ? all[index - 1] : undefined;
  const next = index >= 0 && index < all.length - 1 ? all[index + 1] : undefined;
  const related = pickRelated(project, all);
  const category = project.categories[0];

  const breadcrumbItems = [
    { name: "Library", item: absoluteUrl("/projects/") },
    ...(category
      ? [{ name: category, item: absoluteUrl(`/projects/?cat=${encodeURIComponent(category)}`) }]
      : []),
    { name: project.title, item: absoluteUrl(`/projects/${project.slug}/`) },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbItems.map((entry, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: entry.name,
          item: entry.item,
        })),
      },
      {
        "@type": project.repo ? "SoftwareSourceCode" : "CreativeWork",
        name: project.title,
        description: project.tagline,
        url: absoluteUrl(`/projects/${project.slug}/`),
        datePublished: project.startDate,
        dateModified: project.endDate ?? project.startDate,
        keywords: [...project.tech, ...project.tags].join(", "),
        ...(project.repo ? { codeRepository: project.repo } : {}),
      },
    ],
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 md:px-6 lg:px-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Breadcrumb
        title={project.title}
        category={category}
        status={project.status}
        version={project.version}
      />

      {/* Media theater + capsule deck (Steam 68/32 split) */}
      <div className="mt-4 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <MediaStage
            title={project.title}
            category={category}
            status={project.status}
            screenshots={project.screenshots}
            video={project.video}
          />
        </div>
        <div className="lg:col-span-4">
          <MetaBox project={project} />
        </div>
      </div>

      {/* Key metrics */}
      <div className="mt-6">
        <MetricTiles metrics={project.metrics} />
      </div>

      {/* About + diagram | tech stack + tags */}
      <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="flex flex-col gap-4 lg:col-span-8" aria-labelledby="about-heading">
          <SectionHeader
            id="about-heading"
            title="About this project"
            kicker="// Overview"
          />
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5">
            {project.longDescription.map((para) => (
              <p key={para} className="text-sm leading-relaxed text-muted">
                {para}
              </p>
            ))}
            {project.diagram ? <DiagramStrip steps={project.diagram.steps} /> : null}
          </div>
        </section>

        <section className="flex flex-col gap-4 lg:col-span-4" aria-labelledby="stack-heading">
          <SectionHeader id="stack-heading" title="Tech stack" kicker="// Specs & stack" />
          <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5">
            <ul className="flex flex-wrap gap-2">
              {project.tech.map((t) => (
                <li key={t}>
                  <Link
                    href={`/projects/?tech=${encodeURIComponent(t)}`}
                    className="telemetry rounded border border-border bg-bg-elevated px-2.5 py-1.5 text-muted transition-colors hover:border-accent/60 hover:text-accent"
                  >
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
            {project.tags.length > 0 ? (
              <div className="border-t border-border pt-4">
                <p className="telemetry mb-2 uppercase text-muted">Tags / genres</p>
                <ul className="flex flex-wrap gap-1.5">
                  {project.tags.map((t) => (
                    <li key={t}>
                      <Link
                        href={`/projects/?q=${encodeURIComponent(t)}`}
                        className="telemetry rounded-full border border-border px-2.5 py-1 text-muted transition-colors hover:border-accent/60 hover:text-accent"
                      >
                        {t}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      </div>

      {/* Achievements */}
      {project.achievements.length > 0 ? (
        <section className="mt-8" aria-labelledby="achievements-heading">
          <SectionHeader
            id="achievements-heading"
            title="Achievements"
            kicker="// Unlocked"
            telemetry={`${project.achievements.length} unlocked`}
          />
          <Achievements items={project.achievements} />
        </section>
      ) : null}

      {/* More like this */}
      {related.length > 0 ? (
        <section className="mt-8" aria-labelledby="related-heading">
          <SectionHeader
            id="related-heading"
            title="More like this"
            kicker="// Recommended"
            telemetry={`${related.length} titles`}
          />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {related.map((p) => (
              <GameTile key={p.slug} project={p} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Prev / next */}
      <div className="mt-8">
        <PrevNextNav prev={prev} next={next} index={index} total={all.length} />
      </div>
    </div>
  );
}
