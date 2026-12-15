/**
 * Image conventions + asset existence checks (plan §5.4, §5.5).
 *
 * Shared by the build-time loader (src/lib/content.ts) and
 * scripts/validate-content.mjs — keep it free of path aliases and
 * server-only imports so plain Node can import it directly.
 */
import fs from "node:fs";
import path from "node:path";
import type { ContentIssue, NormalizedProject } from "./schemas.ts";

export const PUBLIC_DIR = path.join(process.cwd(), "public");

const IMAGE_EXTS = ["webp", "png", "jpg", "jpeg", "svg", "gif"] as const;
/** Validation warning threshold (plan §5.5). */
export const MAX_IMAGE_BYTES = 300 * 1024;

/**
 * Convention lookup: `public/projects/<slug>/<kind>.(webp|png|jpg|…)`.
 * Returns the public-relative path (leading slash, no base path — the
 * renderer applies withBase()) or undefined so callers fall back to
 * generated placeholder art.
 */
export function findProjectImage(slug: string, kind: "cover" | "hero" | "logo"): string | undefined {
  const dir = path.join(PUBLIC_DIR, "projects", slug);
  for (const ext of IMAGE_EXTS) {
    const candidate = path.join(dir, `${kind}.${ext}`);
    if (fs.existsSync(candidate)) return `/projects/${slug}/${kind}.${ext}`;
  }
  return undefined;
}

/** Image files in `public/projects/<slug>/shots/`, sorted by filename. */
export function listShotFiles(slug: string): string[] {
  const dir = path.join(PUBLIC_DIR, "projects", slug, "shots");
  try {
    return fs
      .readdirSync(dir)
      .filter((f) => IMAGE_EXTS.some((ext) => f.toLowerCase().endsWith(`.${ext}`)))
      .sort((a, b) => a.localeCompare(b, "en"));
  } catch {
    return [];
  }
}

/** "01-dashboard.webp" → "Dashboard" (leading index + extension dropped). */
export function humanizeFileName(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, "");
  const noIndex = base.replace(/^\d+[-_\s]*/, "");
  const words = noIndex.replace(/[-_]+/g, " ").trim();
  if (!words) return base;
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function exists(publicPath: string): boolean {
  return fs.existsSync(path.join(PUBLIC_DIR, publicPath.replace(/^\//, "")));
}

function sizeOf(publicPath: string): number {
  try {
    return fs.statSync(path.join(PUBLIC_DIR, publicPath.replace(/^\//, ""))).size;
  } catch {
    return 0;
  }
}

/**
 * Errors: an explicitly referenced image/video file under /public that does
 * not exist (convention-discovered files exist by construction).
 * Warnings: images over 300 KB, projects with zero screenshots, videos that
 * are neither an https URL nor a /public path.
 *
 * `projects` must be the normalized array in file order (index = file index).
 */
export function collectAssetIssues(projects: NormalizedProject[]): {
  errors: ContentIssue[];
  warnings: ContentIssue[];
} {
  const errors: ContentIssue[] = [];
  const warnings: ContentIssue[] = [];

  const checkImage = (project: NormalizedProject, i: number, field: "cover" | "hero" | "logo") => {
    const src = project[field];
    if (!src) return;
    if (src.startsWith("http")) return; // external URLs are the owner's call
    if (!exists(src)) {
      errors.push({
        file: "projects.json",
        path: ["projects", i, field],
        message: `image not found at public${src.startsWith("/") ? src : `/${src}`}`,
      });
      return;
    }
    if (sizeOf(src) > MAX_IMAGE_BYTES) {
      warnings.push({
        file: "projects.json",
        path: ["projects", i, field],
        message: `image is ${Math.round(sizeOf(src) / 1024)} KB — compress to under 300 KB`,
      });
    }
  };

  projects.forEach((project, i) => {
    checkImage(project, i, "cover");
    checkImage(project, i, "hero");
    checkImage(project, i, "logo");

    project.screenshots.forEach((shot, si) => {
      if (shot.src.startsWith("http")) return;
      if (!exists(shot.src)) {
        errors.push({
          file: "projects.json",
          path: ["projects", i, "screenshots", si],
          message: `image not found at public${shot.src}`,
        });
        return;
      }
      if (sizeOf(shot.src) > MAX_IMAGE_BYTES) {
        warnings.push({
          file: "projects.json",
          path: ["projects", i, "screenshots", si],
          message: `image is ${Math.round(sizeOf(shot.src) / 1024)} KB — compress to under 300 KB`,
        });
      }
    });

    if (project.video) {
      if (project.video.startsWith("/")) {
        if (!exists(project.video)) {
          errors.push({
            file: "projects.json",
            path: ["projects", i, "video"],
            message: `video not found at public${project.video}`,
          });
        }
      } else if (!project.video.startsWith("http")) {
        warnings.push({
          file: "projects.json",
          path: ["projects", i, "video"],
          message: `use an https URL or a path under /public (got "${project.video}")`,
        });
      }
    }

    if (!project.hidden && project.screenshots.length === 0) {
      warnings.push({
        file: "projects.json",
        path: ["projects", i, "screenshots"],
        message: `no screenshots — drop files into public/projects/${project.slug}/shots/ (01-….webp)`,
      });
    }
  });

  return { errors, warnings };
}
