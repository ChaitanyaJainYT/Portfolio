import { getFeaturedProjects, getSiteConfig } from "@/lib/content";
import { FeaturedCarousel } from "@/components/home/FeaturedCarousel";
import { Hero } from "@/components/home/Hero";
import { LibraryPreview } from "@/components/home/LibraryPreview";
import { ProfileCard } from "@/components/home/ProfileCard";
import { StatStrip } from "@/components/home/StatStrip";

/**
 * Home (plan §9): Hero → StatStrip → FeaturedCarousel → LibraryPreview.
 * Section order and copy rules live in the plan; all content flows through
 * the Zod-validated loader. The carousel is a client component, so this
 * server page fetches its props.
 */
export default function HomePage() {
  const site = getSiteConfig();
  const featured = getFeaturedProjects();

  return (
    <>
      <Hero>
        <ProfileCard />
      </Hero>
      <StatStrip />
      {site.sections.featured && featured.length > 0 ? (
        <FeaturedCarousel title={site.sectionTitles.featured} projects={featured} />
      ) : null}
      <LibraryPreview />
    </>
  );
}
