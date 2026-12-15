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

/** Derive a kebab-case slug from a title (plan §5.4). */
export function deriveSlug(title: string): string {
  return (
    title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "project"
  );
}

/* ------------------------------------------------------------------ */
/* Issue formatting (shared by the loader and scripts/validate-content) */
/* ------------------------------------------------------------------ */

export interface ContentIssue {
  /** Content file the issue belongs to, e.g. "projects.json". */
  file: ContentFileName;
  path: PropertyKey[];
  message: string;
}

function getByPath(data: unknown, path: PropertyKey[]): unknown {
  let cur: unknown = data;
  for (const key of path) {
    if (cur === null || cur === undefined) return undefined;
    cur = (cur as Record<PropertyKey, unknown>)[key];
  }
  return cur;
}

/** Deepest object along the path that has a title/name/label, for the error header. */
function getEntryLabel(data: unknown, path: PropertyKey[]): string | undefined {
  let cur: unknown = data;
  let label: string | undefined;
  for (const key of path) {
    if (cur === null || cur === undefined || typeof cur !== "object") break;
    cur = (cur as Record<PropertyKey, unknown>)[key];
    if (cur && typeof cur === "object" && !Array.isArray(cur)) {
      const obj = cur as Record<string, unknown>;
      const candidate = obj.title ?? obj.name ?? obj.label;
      if (typeof candidate === "string") label = candidate;
    }
  }
  return label;
}

function formatPath(path: PropertyKey[]): string {
  let out = "";
  for (const part of path) {
    if (typeof part === "number") out += `[${part}]`;
    else out = out ? `${out}.${String(part)}` : String(part);
  }
  return out;
}

function repr(value: unknown): string {
  if (value === undefined) return "undefined";
  if (typeof value === "string") return value; // messages wrap {VALUE} in quotes
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

/**
 * One human-friendly line: `✖ content/projects.json → projects[2] ("Teams Bot") → startDate: … (got "March 2025")`.
 * Interpolates the `{VALUE}` / `{LENGTH}` placeholders used in schema messages.
 */
export function issueLine(
  file: string,
  path: PropertyKey[],
  data: unknown,
  message: string,
  mark = "✖",
): string {
  const value = getByPath(data, path);
  const len = typeof value === "string" ? value.length : String(value ?? "").length;
  const msg = message
    .replaceAll("{VALUE}", repr(value))
    .replaceAll("{LENGTH}", String(len));

  if (path.length === 0) return `${mark} content/${file} → ${msg}`;

  const last = path[path.length - 1];
  const hasField = typeof last === "string";
  const headPath = hasField ? path.slice(0, -1) : path;
  const headStr = formatPath(headPath);
  const entry = getEntryLabel(data, path);
  const head = headStr ? `${headStr}${entry ? ` ("${entry}")` : ""} → ` : "";
  const field = hasField ? `${String(last)}: ` : "";
  return `${mark} content/${file} → ${head}${field}${msg}`;
}

/** Format a batch of Zod issues as one multi-line error message. */
export function formatZodIssues(
  file: string,
  issues: readonly { path: PropertyKey[]; message: string }[],
  data: unknown,
): string {
  return issues.map((i) => issueLine(file, i.path, data, i.message)).join("\n");
}

/* ------------------------------------------------------------------ */
/* Cross-file checks (shared: loader fails build, script fails CI)     */
/* ------------------------------------------------------------------ */

/**
 * Checks Zod cannot express: duplicate slugs (incl. derived), `related`
 * and `activity.project` pointing at missing slugs, unknown `tech`
 * (warning — plan §5.4), tagline length warning, missing demo/repo.
 */
export function crossCheckProjects(
  projects: z.infer<typeof ProjectsFile>,
  skills?: z.infer<typeof SkillsFile>,
  activity?: z.infer<typeof ActivityFile>,
): { errors: ContentIssue[]; warnings: ContentIssue[] } {
  const errors: ContentIssue[] = [];
  const warnings: ContentIssue[] = [];

  const slugIndex = new Map<string, number>();
  projects.projects.forEach((p, i) => {
    const slug = p.slug ?? deriveSlug(p.title);
    const prev = slugIndex.get(slug);
    if (prev !== undefined) {
      errors.push({
        file: "projects.json",
        path: ["projects", i],
        message: `duplicate slug "${slug}" — already used by projects[${prev}] ("${projects.projects[prev].title}")`,
      });
    } else {
      slugIndex.set(slug, i);
    }
  });

  projects.projects.forEach((p, i) => {
    for (const rel of p.related) {
      if (!slugIndex.has(rel)) {
        errors.push({
          file: "projects.json",
          path: ["projects", i, "related"],
          message: `no project with slug "${rel}"`,
        });
      }
    }
    // Hidden drafts are expected to be incomplete — no noise for them.
    if (p.hidden) return;
    if (!p.demo && !p.repo && !p.confidential) {
      warnings.push({
        file: "projects.json",
        path: ["projects", i],
        message: "no demo and no repo — the tile's Launch button will be disabled",
      });
    }
    if (p.tagline && p.tagline.length > 90) {
      warnings.push({
        file: "projects.json",
        path: ["projects", i, "tagline"],
        message: `tagline is ${p.tagline.length} chars — keep it under 90`,
      });
    }
    p.screenshots?.forEach((s, si) => {
      if (typeof s === "object" && !s.alt) {
        warnings.push({
          file: "projects.json",
          path: ["projects", i, "screenshots", si],
          message: "missing alt text",
        });
      }
    });
  });

  if (skills) {
    const lookup = new Set<string>();
    for (const group of skills.groups) {
      for (const skill of group.skills) {
        lookup.add(skill.key.toLowerCase());
        lookup.add(skill.label.toLowerCase());
        for (const alias of skill.aliases) lookup.add(alias.toLowerCase());
      }
    }
    projects.projects.forEach((p, i) => {
      if (p.hidden) return;
      for (const tech of p.tech) {
        if (!lookup.has(tech.toLowerCase())) {
          warnings.push({
            file: "projects.json",
            path: ["projects", i, "tech"],
            message: `unknown tech "${tech}" — add it to content/skills.json (renders a generic badge)`,
          });
        }
      }
    });
  }

  if (activity) {
    activity.items.forEach((item, i) => {
      if (item.project && !slugIndex.has(item.project)) {
        errors.push({
          file: "activity.json",
          path: ["items", i, "project"],
          message: `no project with slug "${item.project}"`,
        });
      }
    });
  }

  return { errors, warnings };
}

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

export const ThemeNameSchema = z.enum(["steam", "cyberpunk", "xbox"]);
export type ThemeName = z.infer<typeof ThemeNameSchema>;

export const SiteFile = z
  .object({
    $schema: z.string().optional(),
    defaultTheme: ThemeNameSchema.default("steam"),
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

/** Content shapes as written by the owner (defaults applied by Zod). */
export type Project = ProjectInputType;
export type Profile = z.infer<typeof ProfileFile>;
export type SiteConfig = SiteConfigType;
export type Social = SocialType;
export type Skills = z.infer<typeof SkillsFile>;
export type Skill = SkillInputType;
export type SkillGroup = SkillGroupInputType;
export type Timeline = z.infer<typeof TimelineFile>;
export type TimelineItem = TimelineItemInputType;
export type Achievements = z.infer<typeof AchievementsFile>;
export type Achievement = AchievementInputType;
export type Activity = z.infer<typeof ActivityFile>;
export type ActivityItem = ActivityInputType;
export type ProjectsData = z.infer<typeof ProjectsFile>;

/* ------------------------------------------------------------------ */
/* Normalized shape (post loader) — what components actually consume   */
/* ------------------------------------------------------------------ */

export interface NormalizedAchievement {
  title: string;
  description?: string;
  /** Always present after normalization (defaults to 🏆). */
  icon: string;
  rarity: RarityType;
}

export interface NormalizedScreenshot {
  /** Path relative to /public (leading slash), no base path applied. */
  src: string;
  /** Never empty — falls back to a humanized filename + project title. */
  alt: string;
  caption?: string;
}

export interface NormalizedLink {
  label: string;
  url: string;
  type?: "demo" | "repo" | "case-study" | "docs" | "video" | "other";
}

/**
 * The fully normalized project: slug derived, defaults applied, tagline and
 * longDescription always present, achievements always objects, images
 * resolved by convention (explicit paths kept as written — validation
 * errors if they don't exist), duration derived. Never written by hand.
 */
export interface NormalizedProject {
  title: string;
  slug: string;
  tagline: string;
  description: string;
  longDescription: string[];
  status: ProjectStatusType;
  startDate: string;
  endDate?: string;
  /** Derived, e.g. "3 months" or "1 year, 2 months". */
  duration: string;
  role: string;
  categories: string[];
  tags: string[];
  tech: string[];
  impactScore: number;
  featured: boolean;
  featuredOrder?: number;
  pinned: boolean;
  hidden: boolean;
  version?: string;
  playtime?: string;
  confidential: boolean;
  demo?: string;
  repo?: string;
  links: NormalizedLink[];
  video?: string;
  achievements: NormalizedAchievement[];
  metrics: Record<string, string>;
  related: string[];
  /** undefined → placeholder art (deterministic gradient, plan §13/D2). */
  cover?: string;
  hero?: string;
  logo?: string;
  screenshots: NormalizedScreenshot[];
  diagram?: { steps: { label: string; sub?: string }[] };
  _todo?: string;
}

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
