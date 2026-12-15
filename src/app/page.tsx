import { Hero } from "@/components/home/Hero";
import { LibraryPreview } from "@/components/home/LibraryPreview";
import { ProfileCard } from "@/components/home/ProfileCard";
import { StatStrip } from "@/components/home/StatStrip";

/**
 * Home (plan §9): Hero → StatStrip → [Phase 4: FeaturedCarousel] →
 * LibraryPreview. Section order and copy rules live in the plan; all
 * content flows through the Zod-validated loader.
 */
export default function HomePage() {
  return (
    <>
      <Hero>
        <ProfileCard />
      </Hero>
      <StatStrip />
      {/* Phase 4: <FeaturedCarousel /> (plan §9.2) */}
      <LibraryPreview />
    </>
  );
}
