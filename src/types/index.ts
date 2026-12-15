/**
 * Content types — re-exported from the Zod schemas (plan §5.5: types are
 * inferred from schemas, never declared by hand). Components should import
 * content types from here or directly from `@/lib/schemas`.
 */

export type {
  Achievement,
  Achievements,
  Activity,
  ActivityItem,
  NormalizedAchievement,
  NormalizedLink,
  NormalizedProject,
  NormalizedScreenshot,
  Profile,
  Project,
  ProjectStatusType as ProjectStatus,
  RarityType as Rarity,
  SiteConfig,
  Skill,
  SkillGroup,
  Skills,
  Social,
  ThemeName,
  Timeline,
  TimelineItem,
} from "@/lib/schemas";

/** Routing-only shape (not content) — derived from site.json at build time. */
export interface NavLink {
  label: string;
  href: string;
  /** matches usePathname() for active state */
  match: string;
}
