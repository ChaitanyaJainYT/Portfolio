/**
 * Zod schemas for every file in /content (plan §5.5).
 *
 * - `*Input` schemas accept exactly what the owner writes (defaults applied,
 *   unknown keys rejected via .strict() so typos like "tehc" fail the build).
 * - `*File` schemas wrap a file with its optional "$schema" key.
 * - Types are inferred from these schemas — never declared by hand.
 *
 * This module must stay import-safe from plain Node (scripts/ imports it
 * directly): only zod, no path aliases, no server-only imports.
 */
import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

export const YearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM, e.g. 2025-03 (got "{VALUE}")');

export const HttpsUrl = z
  .string()
  .url("Must be a valid URL")
  .refine((u) => u.startsWith("https://"), "URL must start with https://");

export const Slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lower-case-kebab-case, e.g. "my-project" (got "{VALUE}")');

/** Owner bookkeeping key allowed on any object (plan §5.9). */
const todo = z.string().optional().describe("Placeholder marker for the owner");

/* ------------------------------------------------------------------ */
/* projects.json                                                       */
/* ------------------------------------------------------------------ */

export const ProjectStatus = z.enum([
  "Released",
  "In Development",
  "Early Access",
  "Prototype",
  "Archived",
]);

export const Rarity = z.enum(["common", "rare", "epic", "legendary"]);

export const ProjectAchievementInput = z.union([
  z.string().min(1),
  z
    .object({
      title: z.string().min(1),
      description: z.string().optional(),
      icon: z.string().optional(),
      rarity: Rarity.default("common"),
      _todo: todo,
    })
    .strict(),
]);

export const ProjectLinkInput = z
  .object({
    label: z.string().min(1),
    url: HttpsUrl,
    type: z.enum(["demo", "repo", "case-study", "docs", "video", "other"]).optional(),
    _todo: todo,
  })
  .strict();

export const ScreenshotInput = z.union([
  z.string().min(1),
  z
    .object({
      src: z.string().min(1),
      alt: z.string().optional(),
      caption: z.string().optional(),
      _todo: todo,
    })
    .strict(),
]);

export const DiagramInput = z
  .object({
    steps: z
      .array(
        z
          .object({
            label: z.string().min(1),
            sub: z.string().optional(),
            _todo: todo,
          })
          .strict(),
      )
          .min(1),
    _todo: todo,
  })
  .strict();

export const ProjectInput = z
  .object({
    _todo: todo,
    title: z.string().min(1, "Required"),
    slug: Slug.optional(),
    tagline: z.string().max(90, "Keep the tagline under 90 chars (got {LENGTH} chars)").optional(),
    description: z
      .string()
      .min(20, "Describe the project in 20–300 chars (got {LENGTH} chars)")
      .max(300, "Describe the project in 20–300 chars (got {LENGTH} chars)"),
    longDescription: z.union([z.string(), z.array(z.string())]).optional(),
    status: ProjectStatus.default("Released"),
    startDate: YearMonth,
    endDate: YearMonth.optional(),
    role: z.string().optional(),
    categories: z.array(z.string().min(1)).default([]),
    tags: z.array(z.string().min(1)).default([]),
    tech: z.array(z.string().min(1)).min(1, "List at least one technology"),
    impactScore: z.number().int().min(1).max(5).default(3),
    featured: z.boolean().default(false),
    featuredOrder: z.number().int().min(0).optional(),
    pinned: z.boolean().default(false),
    hidden: z.boolean().default(false),
    version: z.string().optional(),
    playtime: z.string().optional(),
    confidential: z.boolean().default(false),
    demo: HttpsUrl.optional(),
    repo: HttpsUrl.optional(),
    links: z.array(ProjectLinkInput).default([]),
    video: z.string().optional(),
    achievements: z.array(ProjectAchievementInput).default([]),
    metrics: z.record(z.string(), z.string()).default({}),
    related: z.array(Slug).default([]),
    cover: z.string().optional(),
    hero: z.string().optional(),
    logo: z.string().optional(),
    screenshots: z.array(ScreenshotInput).optional(),
    diagram: DiagramInput.optional(),
  })
  .strict()
  .refine((p) => !p.endDate || p.endDate >= p.startDate, {
    message: 'endDate must not be earlier than startDate (got "{VALUE}")',
    path: ["endDate"],
  })
  .refine((p) => !(p.featured && p.hidden), {
    message: 'A project cannot be both featured and hidden — remove one of them',
    path: ["featured"],
  });

export const ProjectsFile = z
  .object({
    $schema: z.string().optional(),
    projects: z.array(ProjectInput),
  })
  .strict();

/* ------------------------------------------------------------------ */
/* profile.json                                                        */
/* ------------------------------------------------------------------ */

export const SocialInput = z
  .object({
    type: z.string().min(1),
    url: HttpsUrl,
    _todo: todo,
  })
  .strict();

export const ProfileInput = z
  .object({
    _todo: todo,
    name: z.string().min(1),
    handle: z.string().min(1),
    headline: z.string().min(1),
    subheadline: z.string().optional(),
    nowPlaying: z.string().optional(),
    location: z.string().optional(),
    email: z.string().email("Must be a valid email").optional(),
    resume: z.string().optional(),
    avatar: z.string().optional(),
    bio: z.array(z.string()).optional(),
    socials: z.array(SocialInput).default([]),
    githubUsername: z.string().optional(),
    stats: z
      .object({
        yearsExperience: z.number().min(0).nullable().optional(),
        technologies: z.number().min(0).nullable().optional(),
        contributions: z.number().min(0).nullable().optional(),
        projectsBuilt: z.number().min(0).nullable().optional(),
      })
      .strict()
      .optional(),
    rank: z.string().optional(),
    xp: z
      .object({
        current: z.number().min(0),
        max: z.number().min(1),
        nextLabel: z.string().optional(),
        _todo: todo,
      })
      .strict()
      .optional(),
    loadout: z
      .array(
        z
          .object({
            label: z.string().min(1),
            value: z.string().min(1),
            note: z.string().optional(),
            _todo: todo,
          })
          .strict(),
      )
      .optional(),
  })
  .strict();

/** profile.json is the object itself — add the optional $schema key to it. */
export const ProfileFile = ProfileInput.extend({ $schema: z.string().optional() });

/* ------------------------------------------------------------------ */
/* skills.json                                                         */
/* ------------------------------------------------------------------ */

export const SkillInput = z
  .object({
    _todo: todo,
    key: z.string().min(1),
    label: z.string().min(1),
    aliases: z.array(z.string()).default([]),
    level: z.number().int().min(1).max(5).default(3),
    yearsUsed: z.number().min(0).optional(),
    icon: z.string().optional(),
  })
  .strict();

export const SkillGroupInput = z
  .object({
    _todo: todo,
    name: z.string().min(1),
    icon: z.string().optional(),
    skills: z.array(SkillInput).min(1),
  })
  .strict();

export const SkillsFile = z
  .object({
    $schema: z.string().optional(),
    groups: z.array(SkillGroupInput).min(1),
  })
  .strict();

/* ------------------------------------------------------------------ */
/* timeline.json                                                       */
/* ------------------------------------------------------------------ */

export const TimelineItemInput = z
  .object({
    _todo: todo,
    type: z.enum(["work", "education", "milestone", "award"]).default("work"),
    title: z.string().min(1),
    org: z.string().min(1),
    start: YearMonth,
    end: YearMonth.optional(),
    summary: z.string().optional(),
    highlights: z.array(z.string()).default([]),
  })
  .strict()
  .refine((i) => !i.end || i.end >= i.start, {
    message: 'end must not be earlier than start (got "{VALUE}")',
    path: ["end"],
  });

export const TimelineFile = z
  .object({
    $schema: z.string().optional(),
    items: z.array(TimelineItemInput),
  })
  .strict();

/* ------------------------------------------------------------------ */
/* achievements.json                                                   */
/* ------------------------------------------------------------------ */

export const AchievementInput = z
  .object({
    _todo: todo,
    title: z.string().min(1),
    description: z.string().optional(),
    icon: z.string().optional(),
    rarity: Rarity.default("common"),
    unlocked: z.boolean().default(false),
    progress: z.number().int().min(0).max(100).optional(),
    unlockedDate: z.string().optional(),
  })
  .strict();

export const AchievementsFile = z
  .object({
    $schema: z.string().optional(),
    items: z.array(AchievementInput).min(1),
  })
  .strict();

/* ------------------------------------------------------------------ */
/* activity.json                                                       */
/* ------------------------------------------------------------------ */

export const ActivityInput = z
  .object({
    _todo: todo,
    title: z.string().min(1),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD (got "{VALUE}")'),
    project: Slug.optional(),
    version: z.string().optional(),
    description: z.string().optional(),
  })
  .strict();

export const ActivityFile = z
  .object({
    $schema: z.string().optional(),
    items: z.array(ActivityInput),
  })
  .strict();

/* ------------------------------------------------------------------ */
/* site.json                                                           */
/* ------------------------------------------------------------------ */

export const ThemeName = z.enum(["steam", "cyberpunk", "xbox"]);

export const SiteFile = z
  .object({
    $schema: z.string().optional(),
    defaultTheme: ThemeName.default("steam"),
    sections: z
      .object({
        featured: z.boolean().default(true),
        library: z.boolean().default(true),
        skills: z.boolean().default(true),
        timeline: z.boolean().default(true),
        stats: z.boolean().default(true),
        activity: z.boolean().default(true),
        contact: z.boolean().default(true),
      })
      .strict()
      .prefault({}),
    sectionTitles: z.record(z.string(), z.string()).default({}),
    nav: z
      .object({
        store: z.string().min(1),
        library: z.string().min(1),
        profile: z.string().min(1),
        contact: z.string().min(1),
      })
      .strict(),
    seo: z
      .object({
        defaultTitle: z.string().min(1),
        titleTemplate: z.string().min(1),
        defaultDescription: z.string().min(1),
      })
      .strict(),
  })
  .strict();

/* ------------------------------------------------------------------ */
/* Inferred types (the source of truth for components)                 */
/* ------------------------------------------------------------------ */

export type ProjectInputType = z.infer<typeof ProjectInput>;
export type SkillInputType = z.infer<typeof SkillInput>;
export type SkillGroupInputType = z.infer<typeof SkillGroupInput>;
export type TimelineItemInputType = z.infer<typeof TimelineItemInput>;
export type AchievementInputType = z.infer<typeof AchievementInput>;
export type ActivityInputType = z.infer<typeof ActivityInput>;
export type SiteConfigType = z.infer<typeof SiteFile>;
export type SocialType = z.infer<typeof SocialInput>;
export type ProjectStatusType = z.infer<typeof ProjectStatus>;
export type RarityType = z.infer<typeof Rarity>;

export const FileSchemas = {
  "projects.json": ProjectsFile,
  "profile.json": ProfileFile,
  "skills.json": SkillsFile,
  "timeline.json": TimelineFile,
  "achievements.json": AchievementsFile,
  "activity.json": ActivityFile,
  "site.json": SiteFile,
} as const;

export type ContentFileName = keyof typeof FileSchemas;
