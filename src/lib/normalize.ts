/**
 * Normalization: turns validated input (defaults already applied by Zod)
 * into the `NormalizedProject` shape components consume (plan §5.5).
 *
 * Pure data + the image-convention lookup from assets.ts — no server-only
 * import so scripts/validate-content.mjs can reuse it.
 */
import { deriveSlug } from "./schemas.ts";
import { findProjectImage, humanizeFileName, listShotFiles } from "./assets.ts";
import type { NormalizedProject, NormalizedScreenshot, Project } from "./schemas.ts";

/** First sentence of the description, capped at 90 chars (plan §5.4). */
function firstSentence(text: string): string {
  const match = text.match(/^[^.!?]*[.!?]/);
  let sentence = (match ? match[0] : text).trim();
  if (sentence.length > 90) sentence = `${sentence.slice(0, 87).trimEnd()}…`;
  return sentence;
}

/** Blank-line split for plain strings; arrays pass through. */
function toParagraphs(value: string | string[] | undefined, fallback: string): string[] {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    const paragraphs = value
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (paragraphs.length > 0) return paragraphs;
  }
  return [fallback];
}

/** Derived "3 months" / "1 year, 2 months" (ongoing projects use the build month). */
function formatDuration(start: string, end?: string): string {
  const [sy, sm] = start.split("-").map(Number);
  const now = new Date();
  const [ey, em] = end ? end.split("-").map(Number) : [now.getFullYear(), now.getMonth() + 1];
  const months = (ey - sy) * 12 + (em - sm);
  if (months <= 0) return "less than a month";
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} year${years > 1 ? "s" : ""}`);
  if (rest > 0) parts.push(`${rest} month${rest > 1 ? "s" : ""}`);
  return parts.join(", ");
}

function defaultAlt(src: string, title: string): string {
  const file = src.split("/").pop() ?? src;
  return `${humanizeFileName(file)} — ${title}`;
}

function normalizeScreenshots(project: Project, slug: string): NormalizedScreenshot[] {
  const entries: (string | { src: string; alt?: string; caption?: string })[] =
    project.screenshots ??
    listShotFiles(slug).map((file) => `/projects/${slug}/shots/${file}`);

  return entries.map((entry) =>
    typeof entry === "string"
      ? { src: entry, alt: defaultAlt(entry, project.title) }
      : { src: entry.src, alt: entry.alt ?? defaultAlt(entry.src, project.title), caption: entry.caption },
  );
}

/** Validate-then-normalize one project. Assumes Zod already passed. */
export function normalizeProject(project: Project): NormalizedProject {
  const slug = project.slug ?? deriveSlug(project.title);
  const description = project.description;

  return {
    title: project.title,
    slug,
    tagline: project.tagline ?? firstSentence(description),
    description,
    longDescription: toParagraphs(project.longDescription, description),
    status: project.status,
    startDate: project.startDate,
    endDate: project.endDate,
    duration: formatDuration(project.startDate, project.endDate),
    role: project.role ?? "",
    categories: project.categories,
    tags: project.tags,
    tech: project.tech,
    impactScore: project.impactScore,
    featured: project.featured,
    featuredOrder: project.featuredOrder,
    pinned: project.pinned,
    hidden: project.hidden,
    version: project.version,
    playtime: project.playtime,
    confidential: project.confidential,
    demo: project.demo,
    repo: project.repo,
    links: project.links,
    video: project.video,
    achievements: project.achievements.map((a) =>
      typeof a === "string"
        ? { title: a, icon: "🏆", rarity: "common" as const }
        : { title: a.title, description: a.description, icon: a.icon ?? "🏆", rarity: a.rarity },
    ),
    metrics: project.metrics,
    related: project.related,
    cover: project.cover ?? findProjectImage(slug, "cover"),
    hero: project.hero ?? findProjectImage(slug, "hero"),
    logo: project.logo ?? findProjectImage(slug, "logo"),
    screenshots: normalizeScreenshots(project, slug),
    diagram: project.diagram,
    _todo: project._todo,
  };
}

/**
 * Default library order: pinned first, then featured by `featuredOrder`,
 * then file order (plan §5.4). Input order is file order.
 */
export function sortForLibrary(projects: NormalizedProject[]): NormalizedProject[] {
  const rank = (p: NormalizedProject) => (p.pinned ? 0 : p.featured ? 1 : 2);
  const sub = (p: NormalizedProject) => (rank(p) === 1 ? (p.featuredOrder ?? Infinity) : Infinity);
  return projects
    .map((project, index) => ({ project, index }))
    .sort(
      (a, b) =>
        rank(a.project) - rank(b.project) ||
        sub(a.project) - sub(b.project) ||
        a.index - b.index,
    )
    .map(({ project }) => project);
}
