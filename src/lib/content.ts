import "server-only";
import fs from "node:fs";
import path from "node:path";
import { collectAssetIssues } from "@/lib/assets";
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
  return load().profile;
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
