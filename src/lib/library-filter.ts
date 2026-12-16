/**
 * Library filtering, sorting and URL state (plan §10) — pure functions so
 * the client view stays declarative and the logic is trivially testable.
 *
 * URL contract (shareable links, static-export friendly):
 *   ?q=<text>&cat=<Category>&status=<A,B>&tech=<X,Y>&sort=<key>&view=<mode>
 * Defaults are omitted so the clean URL stays clean.
 *
 * Facet semantics follow the Stitch behavioural reference: collection is
 * single-select, statuses are OR within the facet, tech chips are AND
 * (every selected chip must be present), and all facets combine with AND.
 */
import type { NormalizedProject, ProjectStatusType } from "./schemas";

export const SORT_KEYS = ["featured", "newest", "oldest", "impact", "alpha"] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export const VIEW_MODES = ["grid", "list", "compact"] as const;
export type ViewMode = (typeof VIEW_MODES)[number];

export interface LibraryFilters {
  /** Free-text search (title, tagline, tech, categories, tags…). */
  q: string;
  /** Single-select collection (category name) — "" = all. */
  cat: string;
  /** Multi-select deploy statuses (OR within facet). */
  statuses: string[];
  /** Multi-select technologies (AND within facet). */
  tech: string[];
  sort: SortKey;
  view: ViewMode;
}

export const DEFAULT_FILTERS: LibraryFilters = {
  q: "",
  cat: "",
  statuses: [],
  tech: [],
  sort: "featured",
  view: "grid",
};

/**
 * True when no facet (search/collection/status/tech) is active — the
 * clear-all affordances key off this. Sort and view are display
 * preferences, not filters, and survive a clear.
 */
export function isDefaultFilters(f: LibraryFilters): boolean {
  return !f.q && !f.cat && f.statuses.length === 0 && f.tech.length === 0;
}

/** The facet portion of the state, reset by "clear all". */
export function clearedFacets(f: LibraryFilters): LibraryFilters {
  return { ...f, q: "", cat: "", statuses: [], tech: [] };
}

/** Parse URL search params into a valid filter set (junk falls back). */
export function parseFilters(sp: URLSearchParams): LibraryFilters {
  const sort = sp.get("sort");
  const view = sp.get("view");
  return {
    q: sp.get("q") ?? "",
    cat: sp.get("cat") ?? "",
    statuses: (sp.get("status") ?? "").split(",").filter(Boolean),
    tech: (sp.get("tech") ?? "").split(",").filter(Boolean),
    sort: SORT_KEYS.includes(sort as SortKey) ? (sort as SortKey) : DEFAULT_FILTERS.sort,
    view: VIEW_MODES.includes(view as ViewMode) ? (view as ViewMode) : DEFAULT_FILTERS.view,
  };
}

/** Serialize a filter set; defaults are omitted ("" = clean URL). */
export function serializeFilters(f: LibraryFilters): string {
  const sp = new URLSearchParams();
  if (f.q) sp.set("q", f.q);
  if (f.cat) sp.set("cat", f.cat);
  if (f.statuses.length > 0) sp.set("status", f.statuses.join(","));
  if (f.tech.length > 0) sp.set("tech", f.tech.join(","));
  if (f.sort !== DEFAULT_FILTERS.sort) sp.set("sort", f.sort);
  if (f.view !== DEFAULT_FILTERS.view) sp.set("view", f.view);
  return sp.toString();
}

/** Search haystack — everything a recruiter might type. */
function haystack(p: NormalizedProject): string {
  return [
    p.title,
    p.tagline,
    p.description,
    p.status,
    p.categories.join(" "),
    p.tech.join(" "),
    p.tags.join(" "),
  ]
    .join(" ")
    .toLowerCase();
}

/** Apply all facets to the library (order preserved — sort is separate). */
export function filterProjects(projects: NormalizedProject[], f: LibraryFilters): NormalizedProject[] {
  const q = f.q.trim().toLowerCase();
  return projects.filter((p) => {
    if (f.cat && !p.categories.includes(f.cat)) return false;
    if (f.statuses.length > 0 && !f.statuses.includes(p.status)) return false;
    if (f.tech.length > 0 && !f.tech.every((t) => p.tech.includes(t))) return false;
    if (q && !haystack(p).includes(q)) return false;
    return true;
  });
}

/** Sort a (already filtered) list; "featured" keeps library order. */
export function sortProjects(projects: NormalizedProject[], sort: SortKey): NormalizedProject[] {
  const list = [...projects];
  switch (sort) {
    case "newest":
      return list.sort((a, b) => endKey(b).localeCompare(endKey(a)) || a.title.localeCompare(b.title));
    case "oldest":
      return list.sort((a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title));
    case "impact":
      return list.sort((a, b) => b.impactScore - a.impactScore || a.title.localeCompare(b.title));
    case "alpha":
      return list.sort((a, b) => a.title.localeCompare(b.title));
    case "featured":
    default:
      return list;
  }
}

function endKey(p: NormalizedProject): string {
  return p.endDate ?? p.startDate;
}

/* ------------------------------------------------------------------ */
/* Facet counts (computed over the full library, never over the result) */
/* ------------------------------------------------------------------ */

export interface FacetCounts {
  /** Every category present, count desc then alpha. */
  collections: Array<{ name: string; count: number }>;
  /** Statuses with at least one project, schema order. */
  statuses: Array<{ status: ProjectStatusType; count: number }>;
  /** Every tech present, count desc then alpha. */
  tech: Array<{ name: string; count: number }>;
}

const STATUS_ORDER: ProjectStatusType[] = [
  "Released",
  "In Development",
  "Early Access",
  "Prototype",
  "Archived",
];

export function facetCounts(projects: NormalizedProject[]): FacetCounts {
  const catMap = new Map<string, number>();
  const statusMap = new Map<string, number>();
  const techMap = new Map<string, number>();

  for (const p of projects) {
    for (const c of p.categories) catMap.set(c, (catMap.get(c) ?? 0) + 1);
    statusMap.set(p.status, (statusMap.get(p.status) ?? 0) + 1);
    for (const t of p.tech) techMap.set(t, (techMap.get(t) ?? 0) + 1);
  }

  const byCountThenAlpha = (a: [string, number], b: [string, number]) =>
    b[1] - a[1] || a[0].localeCompare(b[0]);

  return {
    collections: [...catMap.entries()].sort(byCountThenAlpha).map(([name, count]) => ({ name, count })),
    statuses: STATUS_ORDER.filter((s) => statusMap.has(s)).map((status) => ({
      status,
      count: statusMap.get(status)!,
    })),
    tech: [...techMap.entries()].sort(byCountThenAlpha).map(([name, count]) => ({ name, count })),
  };
}
