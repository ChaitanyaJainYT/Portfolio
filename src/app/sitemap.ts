import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/content";
import { absoluteUrl } from "@/lib/paths";

/* output: 'export' requires route handlers to declare static rendering. */
export const dynamic = "force-static";

/**
 * sitemap.xml (plan §17): home + library + about + every visible project
 * route. `trailingSlash: true` means each route is an index.html, so URLs
 * end with `/`. Hidden drafts never route (getProjects filters them), so
 * they never appear here either. Dev tooling pages are excluded (robots
 * disallows /dev/).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/projects/"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/about/"), changeFrequency: "monthly", priority: 0.7 },
  ];

  const projectRoutes: MetadataRoute.Sitemap = getProjects().map((p) => ({
    url: absoluteUrl(`/projects/${p.slug}/`),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...projectRoutes];
}
