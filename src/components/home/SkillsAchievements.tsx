"use client";

import { Achievements } from "./Achievements";
import { SkillTree } from "./SkillTree";
import { ProgressBar, SectionHeader, Tabs, type TabItem } from "@/components/ui";
import type { Achievement, SkillGroup } from "@/types";

/**
 * Skills & Achievements (plan §9.4): one section with a Skill Tree /
 * Achievements tab pair, a global "unlocked" counter and progress bar.
 * The two panels are the same components /about renders standalone.
 */
export function SkillsAchievements({
  title,
  groups,
  achievements,
}: {
  title: string;
  groups: SkillGroup[];
  achievements: Achievement[];
}) {
  if (groups.length === 0 && achievements.length === 0) return null;

  const unlocked = achievements.filter((a) => a.unlocked).length;

  const items: TabItem[] = [
    {
      id: "tree",
      label: "Skill Tree",
      content: <SkillTree groups={groups} />,
    },
    {
      id: "trophies",
      label: "Achievements",
      content: <Achievements items={achievements} showProgress={false} />,
    },
  ];

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="cv-skip mx-auto max-w-[1440px] px-4 py-12 md:px-6 lg:px-10"
    >
      <SectionHeader
        id="skills-heading"
        title={title}
        kicker="// Perks & trophies"
        telemetry={
          achievements.length > 0
            ? `${unlocked} / ${achievements.length} unlocked`
            : `${groups.length} branches`
        }
      />
      {achievements.length > 0 ? (
        <ProgressBar
          value={unlocked}
          max={achievements.length}
          tone="legendary"
          label="Achievements unlocked"
          showValue
          valueLabel={`${unlocked} / ${achievements.length}`}
          className="mb-2 max-w-md"
        />
      ) : null}
      <Tabs ariaLabel="Skills and achievements" items={items} panelClassName="pt-4" />
    </section>
  );
}
