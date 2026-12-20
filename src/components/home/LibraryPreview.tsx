import { ArrowRight, Gamepad2 } from "lucide-react";
import { getProjects, getSiteConfig } from "@/lib/content";
import { Button, EmptyState, ScrollReveal, SectionHeader } from "@/components/ui";
import { GameTile } from "@/components/library/GameTile";

const PREVIEW_COUNT = 8;

/**
 * Library Preview (plan §9.3): top 8 titles in library order + a link to
 * the full catalogue. Section title comes from site.json
 * (`sectionTitles.library`) — never from the mockup's literal text.
 */
export function LibraryPreview() {
  const site = getSiteConfig();
  if (!site.sections.library) return null;

  const projects = getProjects();
  const preview = projects.slice(0, PREVIEW_COUNT);

  return (
    <section
      id="library"
      aria-labelledby="library-heading"
      className="cv-skip mx-auto max-w-[1440px] px-4 py-12 md:px-6 lg:px-10"
    >
      <SectionHeader
        id="library-heading"
        title={site.sectionTitles.library}
        kicker="// Select a title"
        telemetry={`${projects.length} ${projects.length === 1 ? "title" : "titles"}`}
      />

      {preview.length === 0 ? (
        <EmptyState
          icon={<Gamepad2 className="h-8 w-8" />}
          title="No titles yet"
          description="Projects will appear here once they are added to content/projects.json."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {preview.map((project, i) => (
            <ScrollReveal key={project.slug} delay={Math.min(i, 7) * 0.05}>
              <GameTile project={project} />
            </ScrollReveal>
          ))}
        </div>
      )}

      {projects.length > preview.length || preview.length > 0 ? (
        <div className="mt-8 flex justify-center">
          <Button href="/projects/" variant="secondary" size="lg">
            View full repository catalogue ({projects.length} titles)
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      ) : null}
    </section>
  );
}
