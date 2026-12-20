import { Suspense } from "react";
import type { Metadata } from "next";
import { getProjects, getSiteConfig } from "@/lib/content";
import { absoluteUrl } from "@/lib/paths";
import { LibraryView } from "@/components/library/LibraryView";
import { SectionHeader } from "@/components/ui";
import { Skeleton } from "@/components/ui/Feedback";

export const metadata: Metadata = {
  title: "Library",
  description:
    "Every shipped project — filter by collection, deploy status and tech stack.",
  alternates: { canonical: absoluteUrl("/projects/") },
  openGraph: {
    title: "Library · Project Arcade",
    description:
      "Every shipped project — filter by collection, deploy status and tech stack.",
    url: absoluteUrl("/projects/"),
    images: [{ url: absoluteUrl("/og/default.png"), width: 1200, height: 630 }],
  },
};

/**
 * Static shell rendered while the client reads URL filter params
 * (`useSearchParams` needs a Suspense boundary in a static export, plan §10).
 * Shaped like the real layout to avoid a layout shift on hydration.
 */
function LibrarySkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-8 md:px-6 lg:px-10">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <div className="rounded-lg border border-border bg-surface p-4">
            <Skeleton className="mb-3 h-10 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
        <div className="flex flex-col gap-4 lg:col-span-9">
          <Skeleton className="h-14 w-full" rounded="rounded-lg" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-72 w-full" rounded="rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Library (plan §10, Stitch `game_library`): the server page renders the
 * page heading statically (SEO) and fetches the catalogue; the interactive
 * filtering brain (`LibraryView`) mounts client-side inside Suspense so it
 * can read URL filter params.
 */
export default function LibraryPage() {
  const site = getSiteConfig();
  const projects = getProjects();
  const stacks = new Set(projects.flatMap((p) => p.tech)).size;

  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-8 md:px-6 lg:px-10">
        <SectionHeader
          as="h1"
          id="library-heading"
          title={site.sectionTitles.library}
          kicker="// Library deck"
          telemetry={`${projects.length} titles · ${stacks} stacks`}
        />
      </div>
      <Suspense fallback={<LibrarySkeleton />}>
        <LibraryView projects={projects} />
      </Suspense>
    </>
  );
}
