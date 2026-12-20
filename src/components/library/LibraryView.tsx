"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SearchX, SlidersHorizontal } from "lucide-react";
import type { NormalizedProject } from "@/lib/schemas";
import { cn, formatMonth } from "@/lib/utils";
import { Button, EmptyState } from "@/components/ui";
import { Modal } from "@/components/ui/Modal";
import {
  clearedFacets,
  facetCounts,
  filterProjects,
  isDefaultFilters,
  parseFilters,
  serializeFilters,
  sortProjects,
  type LibraryFilters,
} from "@/lib/library-filter";
import { LibrarySidebar } from "./LibrarySidebar";
import { FilterBar } from "./FilterBar";
import { LibraryGrid } from "./LibraryGrid";

/** URL params owned by the library — everything else is left untouched. */
const KNOWN_KEYS = ["q", "cat", "status", "tech", "sort", "view"];

/**
 * Library view (plan §10) — the client brain of `/projects/`: facet
 * state, shareable URL sync (patched `history.replaceState`, so filter
 * changes never trigger an RSC round-trip on the static export), `/`
 * search shortcut, desktop sidebar + mobile sticky bar/sheet. All copy
 * and data arrive as props from the server page.
 *
 * Must be rendered inside a `<Suspense>` boundary (static export +
 * `useSearchParams`, plan §10).
 */
export function LibraryView({
  projects,
}: {
  projects: NormalizedProject[];
}) {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<LibraryFilters>(() =>
    parseFilters(new URLSearchParams(searchParams.toString())),
  );
  const [showMoreTech, setShowMoreTech] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const stickySearchRef = useRef<HTMLInputElement>(null);
  const sidebarSearchRef = useRef<HTMLInputElement>(null);
  const sheetSearchRef = useRef<HTMLInputElement>(null);

  const onChange = useCallback(
    (patch: Partial<LibraryFilters>) => setFilters((f) => ({ ...f, ...patch })),
    [],
  );
  const onClear = useCallback(() => setFilters((f) => clearedFacets(f)), []);

  /* Derived data ---------------------------------------------------- */
  const counts = useMemo(() => facetCounts(projects), [projects]);
  const visible = useMemo(() => {
    const filtered = filterProjects(projects, filters);
    return sortProjects(filtered, filters.sort);
  }, [projects, filters]);

  const activeCount =
    (filters.q ? 1 : 0) +
    (filters.cat ? 1 : 0) +
    filters.statuses.length +
    filters.tech.length;

  const latest = useMemo(() => {
    let best: { key: string; project: NormalizedProject } | null = null;
    for (const p of projects) {
      const key = p.endDate ?? p.startDate;
      if (!best || key > best.key) best = { key, project: p };
    }
    return best;
  }, [projects]);

  /* URL sync (shareable links, plan §10) ---------------------------- */
  useEffect(() => {
    const ours = serializeFilters(filters);
    const current = new URLSearchParams(window.location.search);
    const oursParams = new URLSearchParams(ours);
    const unchanged = KNOWN_KEYS.every(
      (k) => (current.get(k) ?? "") === (oursParams.get(k) ?? ""),
    );
    if (unchanged) return;
    // Preserve params we don't own (utm etc.) — D13 "raw path" spirit.
    KNOWN_KEYS.forEach((k) => current.delete(k));
    const rest = current.toString();
    const query = [rest, ours].filter(Boolean).join("&");
    window.history.replaceState(
      window.history.state,
      "",
      query ? `${window.location.pathname}?${query}` : window.location.pathname,
    );
  }, [filters]);

  /* `/` focuses whichever search field is visible --------------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT" ||
          t.isContentEditable)
      ) {
        return;
      }
      const input = [
        sheetSearchRef.current,
        stickySearchRef.current,
        sidebarSearchRef.current,
      ].find((el) => el && el.offsetParent !== null);
      if (input) {
        e.preventDefault();
        input.focus();
        input.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const sidebar = (
    searchRef: React.RefObject<HTMLInputElement | null>,
    searchPlaceholder?: string,
  ) => (
    <LibrarySidebar
      filters={filters}
      counts={counts}
      total={projects.length}
      onChange={onChange}
      onClear={onClear}
      searchRef={searchRef}
      searchPlaceholder={searchPlaceholder}
      showMoreTech={showMoreTech}
      onToggleShowMoreTech={() => setShowMoreTech((v) => !v)}
    />
  );

  return (
    <section
      aria-labelledby="library-heading"
      className="mx-auto max-w-[1440px] px-4 pb-8 md:px-6 lg:px-10"
    >
      {/* Mobile: sticky search + filters button + category chips (plan §10) */}
      <div className="sticky top-14 z-30 -mx-4 mb-4 border-b border-border bg-bg/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6 lg:hidden">
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            />
            <input
              ref={stickySearchRef}
              type="search"
              value={filters.q}
              onChange={(e) => onChange({ q: e.target.value })}
              aria-label="Filter library"
              placeholder="Filter library…"
              className="telemetry w-full rounded border border-border bg-bg-elevated py-2.5 pl-9 pr-3 text-text placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="telemetry relative flex min-h-[42px] shrink-0 items-center gap-2 rounded border border-border bg-bg-elevated px-3 font-bold uppercase tracking-wider text-muted transition-colors hover:text-text"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden />
            Filters
            {activeCount > 0 ? (
              <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-bg">
                {activeCount}
              </span>
            ) : null}
          </button>
        </div>

        <div
          role="group"
          aria-label="Collections"
          className="-mx-1 mt-2.5 flex gap-1.5 overflow-x-auto px-1 pb-1"
        >
          {[{ name: "", count: projects.length }, ...counts.collections].map(({ name, count }) => {
            const active = filters.cat === name;
            return (
              <button
                key={name || "all"}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ cat: name })}
                className={cn(
                  "telemetry shrink-0 rounded-full border px-3 py-1.5 transition-colors",
                  active
                    ? "border-accent/60 bg-accent/15 text-accent"
                    : "border-border bg-bg-elevated text-muted",
                )}
              >
                {name || "All"} · {count}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Desktop sidebar (collapsible, plan §10) */}
        {sidebarOpen ? (
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="rounded-lg border border-border bg-surface p-4">{sidebar(sidebarSearchRef)}</div>
          </aside>
        ) : null}

        <div
          className={cn(
            "flex min-w-0 flex-col gap-4",
            sidebarOpen ? "lg:col-span-9" : "lg:col-span-12",
          )}
        >
          <FilterBar
            filters={filters}
            shown={visible.length}
            total={projects.length}
            onChange={onChange}
            onClear={onClear}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen((v) => !v)}
          />

          {visible.length === 0 ? (
            <EmptyState
              icon={<SearchX className="h-8 w-8" />}
              title="No games match your filters"
              description="Try a different search term or clear the active filters."
              action={
                <Button onClick={onClear} className="mt-1">
                  Clear filters
                </Button>
              }
            />
          ) : (
            <LibraryGrid projects={visible} view={filters.view} />
          )}

          {/* Telemetry shelf — values derived from the catalogue (mockup) */}
          {latest ? (
            <div className="mt-1 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-surface p-4">
              <div className="flex flex-wrap gap-x-8 gap-y-3">
                <div>
                  <p className="telemetry uppercase text-muted">Latest deployment</p>
                  <p className="font-display text-sm font-bold text-text">
                    {formatMonth(latest.key)}
                    {latest.project.version
                      ? ` (${latest.project.version.startsWith("v") ? latest.project.version : `v${latest.project.version}`})`
                      : ""}
                  </p>
                </div>
                <div>
                  <p className="telemetry uppercase text-muted">Catalogue</p>
                  <p className="font-display text-sm font-bold text-accent">
                    {projects.length} titles · {counts.tech.length} stacks
                  </p>
                </div>
              </div>
              <p className="telemetry flex items-center gap-2 font-bold uppercase text-success">
                <span aria-hidden className="h-2 w-2 rounded-full bg-success" />
                All services nominal
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Mobile bottom sheet — the sidebar content (plan §10) */}
      <Modal
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filters"
        description={`${visible.length} of ${projects.length} titles match`}
        footer={
          <>
            <Button variant="ghost" onClick={onClear} disabled={isDefaultFilters(filters)}>
              Clear
            </Button>
            <Button onClick={() => setSheetOpen(false)}>
              Show {visible.length} {visible.length === 1 ? "title" : "titles"}
            </Button>
          </>
        }
      >
        {sidebar(sheetSearchRef, "Filter library…")}
      </Modal>
    </section>
  );
}
