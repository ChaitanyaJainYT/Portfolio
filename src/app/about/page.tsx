import type { Metadata } from "next";
import {
  getAchievements,
  getProfile,
  getSiteConfig,
  getSkills,
  getTimeline,
} from "@/lib/content";
import { personJsonLd } from "@/lib/jsonld";
import { absoluteUrl } from "@/lib/paths";
import { ProfileHeader } from "@/components/about/ProfileHeader";
import { Loadout } from "@/components/about/Loadout";
import { Achievements } from "@/components/home/Achievements";
import { ContactSection } from "@/components/home/ContactSection";
import { SkillTree } from "@/components/home/SkillTree";
import { Timeline } from "@/components/home/Timeline";
import { SectionHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Profile",
  description:
    "Player profile — mastery skill tree, campaign quest log, achievements and direct contact channels.",
  alternates: { canonical: absoluteUrl("/about/") },
};

/**
 * Engineer profile (plan §12, Stitch `engineer_profile_about`): identity
 * header → loadout → skill tree → quest log → achievements → contact.
 * BUILD_PLAN §1.4 folds §12's stats dashboard into the header HUD quad, so
 * there is no duplicate stat strip here. Every section reads the validated
 * content bundle; optional fields (loadout, bio) simply omit themselves.
 */
export default function AboutPage() {
  const site = getSiteConfig();
  const profile = getProfile();
  const groups = getSkills().groups;
  const timeline = getTimeline().items;
  const achievements = getAchievements().items;
  const unlocked = achievements.filter((a) => a.unlocked).length;

  return (
    <>
      {/* JSON-LD Person (plan §17) — invisible to users, read by search engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()) }}
      />
      <div className="mx-auto max-w-[1440px] px-4 pt-8 md:px-6 lg:px-10">
        <ProfileHeader />
        <Loadout />
      </div>

      {groups.length > 0 ? (
        <div className="mx-auto max-w-[1440px] px-4 pt-12 md:px-6 lg:px-10">
          <SectionHeader
            id="skills-heading"
            title={site.sectionTitles.skills}
            kicker="// Perk grid"
            telemetry={`${groups.length} branches`}
          />
          <SkillTree groups={groups} />
        </div>
      ) : null}

      <Timeline items={timeline} title={site.sectionTitles.timeline} />

      {achievements.length > 0 ? (
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-10">
          <SectionHeader
            id="achievements-heading"
            title={site.sectionTitles.achievements ?? "Achievement Showcase"}
            kicker="// Trophy case"
            telemetry={`${unlocked} / ${achievements.length} unlocked`}
          />
          <Achievements items={achievements} />
        </div>
      ) : null}

      {site.sections.contact ? (
        <ContactSection
          title={site.sectionTitles.contactPing ?? site.sectionTitles.contact}
          email={profile.email}
          resume={profile.resume}
          socials={profile.socials}
        />
      ) : null}
    </>
  );
}
