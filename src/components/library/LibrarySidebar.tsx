import type { ReactNode, RefObject } from "react";
import { FilterX, Search } from "lucide-react";
import type { ProjectStatusType } from "@/lib/schemas";
import { getCategoryStyle, STATUS_COLORS } from "@/lib/categories";
import { cn } from "@/lib/utils";
import type { FacetCounts, LibraryFilters } from "@/lib/library-filter";
import { isDefaultFilters } from "@/lib/library-filter";

/** Tech chips shown before the "show more" toggle (plan §10). */
const TECH_PREVIEW = 12;

/**
 * Library filters sidebar (plan §10 / Stitch `game_library`): search,
 * collections with counts, deploy-status checkboxes, tech-matrix chips and
 * a clear-all action. Pure presentation — state and URL sync live in
 * `LibraryView`. Rendered twice (desktop aside + mobile sheet), so it
 * carries no ids of its own.
 */
export function LibrarySidebar({
  filters,
  counts,
  total,
  onChange,
  onClear,
  searchRef,
  showSearch = true,
  searchPlaceholder = "Filter library… (press /)",
  showMoreTech,
  onToggleShowMoreTech,
}: {
  filters: LibraryFilters;
  counts: FacetCounts;
  /** Total titles in the library (for the "All" row). */
  total: number;
  onChange: (patch: Partial<LibraryFilters>) => void;
  onClear: () => void;
  searchRef?: RefObject<HTMLInputElement | null>;
  showSearch?: boolean;
  /** Placeholder for the search field (mobile widths get the short form). */
  searchPlaceholder?: string;
  showMoreTech?: boolean;
  onToggleShowMoreTech?: () => void;
}) {
  const techVisible = showMoreTech ? counts.tech : counts.tech.slice(0, TECH_PREVIEW);
  const techHidden = counts.tech.length - techVisible.length;
  const pristine = isDefaultFilters(filters);

  const toggleStatus = (status: ProjectStatusType) => {
    const on = filters.statuses.includes(status);
    onChange({
      statuses: on ? filters.statuses.filter((s) => s !== status) : [...filters.statuses, status],
    });
  };

  const toggleTech = (tech: string) => {
    const on = filters.tech.includes(tech);
    onChange({ tech: on ? filters.tech.filter((t) => t !== tech) : [...filters.tech, tech] });
  };

  return (
    <div className="flex flex-col gap-5">
      {showSearch ? (
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            ref={searchRef}
            type="search"
            value={filters.q}
            onChange={(e) => onChange({ q: e.target.value })}
            aria-label="Filter library"
            placeholder={searchPlaceholder}
            className="telemetry w-full rounded border border-border bg-bg-elevated py-2.5 pl-9 pr-3 text-text placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>
      ) : null}

      {/* Collections (single-select categories) */}
      <section aria-label="Collections">
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="telemetry font-bold uppercase tracking-widest text-muted">Collections</h2>
          <span className="telemetry text-muted">{counts.collections.length}</span>
        </div>
        <nav className="flex flex-col gap-1">
          <CollectionRow
            label="All Projects"
            count={total}
            active={filters.cat === ""}
            onClick={() => onChange({ cat: "" })}
          />
          {counts.collections.map(({ name, count }) => {
            const { Icon } = getCategoryStyle(name);
            return (
              <CollectionRow
                key={name}
                label={name}
                count={count}
                active={filters.cat === name}
                onClick={() => onChange({ cat: filters.cat === name ? "" : name })}
                icon={<Icon className="h-4 w-4" aria-hidden />}
              />
            );
          })}
        </nav>
      </section>

      {/* Deploy status (multi-select checkboxes) */}
      <section aria-label="Deploy status">
        <h2 className="telemetry mb-2 px-1 font-bold uppercase tracking-widest text-muted">
          Deploy Status
        </h2>
        <div className="flex flex-col gap-0.5 px-1">
          {counts.statuses.map(({ status, count }) => {
            const checked = filters.statuses.includes(status);
            return (
              <label
                key={status}
                className="flex min-h-[32px] cursor-pointer items-center justify-between gap-2 text-sm text-muted hover:text-text"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleStatus(status)}
                    className="h-3.5 w-3.5 accent-accent"
                  />
                  <span
                    aria-hidden
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[status] }}
                  />
                  <span>{status}</span>
                </span>
                <span className="telemetry text-muted">{count}</span>
              </label>
            );
          })}
        </div>
      </section>

      {/* Tech matrix (multi-select chips, AND within facet) */}
      <section aria-label="Tech matrix">
        <h2 className="telemetry mb-2 px-1 font-bold uppercase tracking-widest text-muted">
          Tech Matrix
        </h2>
        <div className="flex flex-wrap gap-1.5 px-1">
          {techVisible.map(({ name, count }) => {
            const active = filters.tech.includes(name);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => toggleTech(name)}
                title={`${count} ${count === 1 ? "title" : "titles"}`}
                className={cn(
                  "telemetry rounded border px-2 py-1 transition-colors",
                  active
                    ? "border-accent/60 bg-accent/15 text-accent"
                    : "border-border bg-bg-elevated text-muted hover:border-border hover:text-text",
                )}
              >
                {name}
              </button>
            );
          })}
          {techHidden > 0 && onToggleShowMoreTech ? (
            <button
              type="button"
              onClick={onToggleShowMoreTech}
              className="telemetry rounded border border-dashed border-border px-2 py-1 text-muted hover:text-text"
            >
              +{techHidden} more
            </button>
          ) : null}
          {showMoreTech && onToggleShowMoreTech && counts.tech.length > TECH_PREVIEW ? (
            <button
              type="button"
              onClick={onToggleShowMoreTech}
              className="telemetry rounded border border-dashed border-border px-2 py-1 text-muted hover:text-text"
            >
              Show less
            </button>
          ) : null}
        </div>
      </section>

      {/* Clear all */}
      <button
        type="button"
        onClick={onClear}
        disabled={pristine}
        className="telemetry flex min-h-[40px] items-center justify-center gap-2 rounded border border-border bg-bg-elevated px-3 py-2 font-bold uppercase tracking-wider text-muted transition-colors hover:border-accent/60 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-muted"
      >
        <FilterX className="h-4 w-4" aria-hidden />
        Clear all filters
      </button>
    </div>
  );
}

function CollectionRow({
  label,
  count,
  active,
  onClick,
  icon,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-current={active ? "true" : undefined}
      onClick={onClick}
      className={cn(
        "flex min-h-[40px] items-center justify-between gap-3 rounded px-3 py-2 text-left font-display text-sm font-semibold transition-colors",
        active
          ? "bg-accent/10 text-accent"
          : "text-muted hover:bg-surface hover:text-text",
      )}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        {icon ?? <span aria-hidden className="h-4 w-4 rounded-sm border border-current opacity-50" />}
        <span className="truncate">{label}</span>
      </span>
      <span
        className={cn(
          "telemetry shrink-0 rounded px-1.5 py-0.5",
          active ? "bg-accent/15 text-accent" : "text-muted",
        )}
      >
        {count}
      </span>
    </button>
  );
}
