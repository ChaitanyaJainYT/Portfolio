import "server-only";
import fs from "node:fs";
import path from "node:path";
import { PUBLIC_DIR, collectAssetIssues } from "@/lib/assets";
import { normalizeProject, sortForLibrary } from "@/lib/normalize";
import type { NavLink } from "@/types";
import {
  FileSchemas,
  crossCheckProjects,
  formatZodIssues,
  issueLine,
  type Achievements,
  type Activity,
  type ContentFileName,
  type NormalizedProject,
  type Profile,
  type ProjectsData,
  type SiteConfig,
  type Skills,
  type Timeline,
} from "@/lib/schemas";

const CONTENT_DIR = path.join(process.cwd(), "content");

interface ContentBundle {
  site: SiteConfig;
  profile: Profile;
  /** All projects in library order (hidden drafts included). */
  projects: NormalizedProject[];
  skills: Skills;
  timeline: Timeline;
  achievements: Achievements;
  activity: Activity;
  warnings: string[];
}

let bundle: ContentBundle | undefined;

/**
 * Read → JSON.parse (file + position on syntax errors) → Zod validate →
 * normalize → cross-file + asset checks. Throws one aggregated, human-
 * friendly error so a bad edit fails `next build` and nothing deploys
 * (plan §5.1, §5.3). Warnings print but never fail the build.
 */
function load(): ContentBundle {
  if (bundle) return bundle;

  const errors: string[] = [];
  const warnings: string[] = [];
  const raw: Partial<Record<ContentFileName, unknown>> = {};
  const parsed: Partial<Record<ContentFileName, object>> = {};

  for (const file of Object.keys(FileSchemas) as ContentFileName[]) {
    let data: unknown;
    try {
      data = readAndParse(file);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
      continue;
    }
    raw[file] = data;
    const result = FileSchemas[file].safeParse(data);
    if (result.success) {
      parsed[file] = result.data as object;
    } else {
      errors.push(formatZodIssues(file, result.error.issues, data));
    }
  }

  // Cross-file + asset checks only make sense once projects parsed cleanly.
  const projectsData = parsed["projects.json"] as ProjectsData | undefined;
  if (projectsData) {
    const normalized = projectsData.projects.map(normalizeProject);

    const cross = crossCheckProjects(
      projectsData,
      parsed["skills.json"] as Skills | undefined,
      parsed["activity.json"] as Activity | undefined,
    );
    for (const issue of cross.errors) {
      errors.push(issueLine(issue.file, issue.path, raw[issue.file], issue.message));
    }
    for (const issue of cross.warnings) {
      warnings.push(issueLine(issue.file, issue.path, raw[issue.file], issue.message, "⚠"));
    }

    const assets = collectAssetIssues(normalized);
    for (const issue of assets.errors) {
      errors.push(issueLine(issue.file, issue.path, raw[issue.file], issue.message));
    }
    for (const issue of assets.warnings) {
      warnings.push(issueLine(issue.file, issue.path, raw[issue.file], issue.message, "⚠"));
    }

    if (errors.length === 0) {
      bundle = {
        site: parsed["site.json"] as SiteConfig,
        profile: parsed["profile.json"] as Profile,
        projects: sortForLibrary(normalized),
        skills: parsed["skills.json"] as Skills,
        timeline: parsed["timeline.json"] as Timeline,
        achievements: parsed["achievements.json"] as Achievements,
        activity: parsed["activity.json"] as Activity,
        warnings,
      };
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `\nContent validation failed (${errors.length} error${errors.length > 1 ? "s" : ""}):\n${errors.join("\n")}\n`,
    );
  }

  for (const warning of warnings) console.warn(warning);
  return bundle as ContentBundle;
}

function readAndParse(file: ContentFileName): unknown {
  let raw: string;
  try {
    raw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf8");
  } catch {
    throw new Error(`✖ content/${file} → file is missing`);
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    // V8 messages include "at position N (line L column C)".
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`✖ content/${file} → invalid JSON: ${detail}`);
  }
}

/* ------------------------------------------------------------------ */
/* Public getters                                                      */
/* ------------------------------------------------------------------ */

export function getSiteConfig(): SiteConfig {
  return load().site;
}

export function getProfile(): Profile {
  const profile = load().profile;
  // Omit the resume link while the PDF isn't in /public — a dead
  // Navbar/Hero button (and the RSC prefetch 404 it triggers) is worse
  // than no button. The buttons reappear on the next build once the file
  // lands at the configured path (plan §5: missing assets are omitted).
  if (
    profile.resume &&
    !/^https?:\/\//.test(profile.resume) &&
    !fs.existsSync(path.join(PUBLIC_DIR, profile.resume.replace(/^\//, "")))
  ) {
    return { ...profile, resume: undefined };
  }
  return profile;
}

/** Visible (non-hidden) projects in library order. */
export function getProjects(): NormalizedProject[] {
  return load().projects.filter((p) => !p.hidden);
}

/** Every project including hidden drafts — dev tooling only. */
export function getAllProjects(): NormalizedProject[] {
  return load().projects;
}

export function getProject(slug: string): NormalizedProject | undefined {
  return getProjects().find((p) => p.slug === slug);
}

export function getSkills(): Skills {
  return load().skills;
}

export function getTimeline(): Timeline {
  return load().timeline;
}

export function getAchievements(): Achievements {
  return load().achievements;
}

export function getActivity(): Activity {
  return load().activity;
}

/** Validation warnings from the last load (dev/content debug page). */
export function getContentWarnings(): string[] {
  return load().warnings;
}

/** Nav links derived from site.json — section toggles hide entries (plan §5.6). */
export function getNavLinks(): NavLink[] {
  const site = getSiteConfig();
  const links: NavLink[] = [{ label: site.nav.store, href: "/", match: "/" }];
  if (site.sections.library) {
    links.push({ label: site.nav.library, href: "/projects/", match: "/projects" });
  }
  links.push({ label: site.nav.profile, href: "/about/", match: "/about" });
  if (site.sections.contact) {
    links.push({ label: site.nav.contact, href: "/#contact", match: "/#contact" });
  }
  return links;
}

/* ------------------------------------------------------------------ */
/* Home helpers (Phase 3)                                              */
/* ------------------------------------------------------------------ */

export interface HomeStats {
  /** Visible project count unless profile.stats.projectsBuilt overrides it. */
  projectsBuilt: number;
  /** Unique tech names across skill groups unless overridden. */
  technologies: number;
  yearsExperience: number | null;
  contributions: number | null;
}

/**
 * Stat-strip numbers (plan §9.7): explicit `profile.stats` values win;
 * anything null is computed from content so the strip can never drift
 * from the library it describes.
 */
export function getStats(): HomeStats {
  const explicit = getProfile().stats ?? {};
  const techNames = new Set(
    getSkills().groups.flatMap((g) => g.skills.map((s) => s.label)),
  );
  return {
    projectsBuilt: explicit.projectsBuilt ?? getProjects().length,
    technologies: explicit.technologies ?? techNames.size,
    yearsExperience: explicit.yearsExperience ?? null,
    contributions: explicit.contributions ?? null,
  };
}

/**
 * Avatar path from profile.json if the file actually exists under /public,
 * else undefined — callers fall back to `<CoverArt variant="avatar">`
 * (plan §5, no broken images). Remote URLs pass through untouched.
 * No basePath prefix here; callers apply `withBase()` at render time.
 */
export function getProfileAvatar(): string | undefined {
  const configured = getProfile().avatar;
  if (!configured) return undefined;
  if (/^https?:\/\//.test(configured)) return configured;
  const rel = configured.replace(/^\//, "");
  return fs.existsSync(path.join(PUBLIC_DIR, rel)) ? configured : undefined;
}

/**
 * Featured carousel slides (plan §9.2): visible + `featured` projects in
 * `featuredOrder` (missing orders sort last; stable sort keeps library
 * order as tiebreaker).
 */
export function getFeaturedProjects(): NormalizedProject[] {
  return getProjects()
    .filter((p) => p.featured)
    .sort((a, b) => (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) - (b.featuredOrder ?? Number.MAX_SAFE_INTEGER));
}
