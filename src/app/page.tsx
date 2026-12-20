import {
  getAchievements,
  getFeaturedProjects,
  getProfile,
  getSiteConfig,
  getSkills,
  getTimeline,
} from "@/lib/content";
import { personJsonLd } from "@/lib/jsonld";
import { ActivityFeed } from "@/components/home/ActivityFeed";
import { BenchmarksSection } from "@/components/home/BenchmarksSection";
import { ContactSection } from "@/components/home/ContactSection";
import { FeaturedCarousel } from "@/components/home/FeaturedCarousel";
import { Hero } from "@/components/home/Hero";
import { LibraryPreview } from "@/components/home/LibraryPreview";
import { ProfileCard } from "@/components/home/ProfileCard";
import { SkillsAchievements } from "@/components/home/SkillsAchievements";
import { StatStrip } from "@/components/home/StatStrip";
import { Timeline } from "@/components/home/Timeline";

/**
 * Home (plan §9): Hero → StatStrip → Featured → Library → Skills &
 * Achievements → Quest Log → Activity → Benchmarks → Contact (§9.4–§9.8
 * between Library and Benchmarks per BUILD_PLAN §1.1). Section order and
 * toggles live in site.json; all content flows through the Zod-validated
 * loader. Client components receive their props from this server page.
 */
export default function HomePage() {
  const site = getSiteConfig();
  const profile = getProfile();
  const featured = getFeaturedProjects();
  const groups = getSkills().groups;
  const timeline = getTimeline().items;
  const achievements = getAchievements().items;

  return (
    <>
      {/* JSON-LD Person (plan §17) — invisible to users, read by search engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()) }}
      />
      <Hero>
        <ProfileCard />
      </Hero>
      <StatStrip />
      {site.sections.featured && featured.length > 0 ? (
        <FeaturedCarousel title={site.sectionTitles.featured} projects={featured} />
      ) : null}
      <LibraryPreview />
      {site.sections.skills && (groups.length > 0 || achievements.length > 0) ? (
        <SkillsAchievements
          title={site.sectionTitles.skills}
          groups={groups}
          achievements={achievements}
        />
      ) : null}
      {site.sections.timeline && timeline.length > 0 ? (
        <Timeline items={timeline} title={site.sectionTitles.timeline} />
      ) : null}
      {site.sections.activity ? <ActivityFeed /> : null}
      {site.sections.stats ? <BenchmarksSection /> : null}
      {site.sections.contact ? (
        <ContactSection
          title={site.sectionTitles.contact}
          email={profile.email}
          resume={profile.resume}
          socials={profile.socials}
        />
      ) : null}
    </>
  );
}
