import type { ReactNode } from "react";
import { LayoutGrid, List, PanelLeft, Rows3, X } from "lucide-react";
import { SegmentedControl } from "@/components/ui";
import { type LibraryFilters, type ViewMode } from "@/lib/library-filter";
import { SortMenu } from "./SortMenu";

interface Pill {
  key: string;
  label: string;
  onRemove: () => void;
}

function buildPills(f: LibraryFilters, onChange: (patch: Partial<LibraryFilters>) => void): Pill[] {
  const pills: Pill[] = [];
  if (f.q) {
    pills.push({
      key: "q",
      label: `Search: “${f.q}”`,
      onRemove: () => onChange({ q: "" }),
    });
  }
  if (f.cat) {
    pills.push({
      key: "cat",
      label: `Collection: ${f.cat}`,
      onRemove: () => onChange({ cat: "" }),
    });
  }
  for (const s of f.statuses) {
    pills.push({
      key: `s:${s}`,
      label: `Status: ${s}`,
      onRemove: () => onChange({ statuses: f.statuses.filter((x) => x !== s) }),
    });
  }
  for (const t of f.tech) {
    pills.push({
      key: `t:${t}`,
      label: `Tech: ${t}`,
      onRemove: () => onChange({ tech: f.tech.filter((x) => x !== t) }),
    });
  }
  return pills;
}

const VIEW_OPTIONS: Array<{ value: ViewMode; label: ReactNode }> = [
  {
    value: "grid",
    label: (
      <>
        <LayoutGrid className="h-4 w-4" aria-hidden />
        <span className="sr-only">Grid view</span>
      </>
    ),
  },
  {
    value: "list",
    label: (
      <>
        <List className="h-4 w-4" aria-hidden />
        <span className="sr-only">List view</span>
      </>
    ),
  },
  {
    value: "compact",
    label: (
      <>
        <Rows3 className="h-4 w-4" aria-hidden />
        <span className="sr-only">Compact view</span>
      </>
    ),
  },
];

/**
 * Toolbar above the grid (plan §10): result counter, removable active
 * filter chips, sort dropdown and the grid/list/compact view toggle.
 */
export function FilterBar({
  filters,
  shown,
  total,
  onChange,
  onClear,
  sidebarOpen,
  onToggleSidebar,
}: {
  filters: LibraryFilters;
  shown: number;
  total: number;
  onChange: (patch: Partial<LibraryFilters>) => void;
  onClear: () => void;
  /** Desktop sidebar collapse (plan §10 "collapsible sidebar"). */
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}) {
  const pills = buildPills(filters, onChange);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <span aria-live="polite" className="telemetry font-bold uppercase tracking-wider text-accent">
          Showing {shown} of {total} titles
        </span>
        {pills.map((pill) => (
          <span
            key={pill.key}
            className="telemetry inline-flex max-w-[16rem] items-center gap-1 rounded border border-border bg-bg-elevated px-2 py-1 text-muted"
          >
            <span className="truncate">{pill.label}</span>
            <button
              type="button"
              aria-label={`Remove filter ${pill.label}`}
              onClick={pill.onRemove}
              className="shrink-0 rounded p-0.5 hover:text-accent"
            >
              <X className="h-3 w-3" aria-hidden />
            </button>
          </span>
        ))}
        {pills.length > 1 ? (
          <button
            type="button"
            onClick={onClear}
            className="telemetry rounded px-1.5 py-1 text-muted underline-offset-2 hover:text-accent hover:underline"
          >
            Clear all
          </button>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        {onToggleSidebar ? (
          <button
            type="button"
            aria-expanded={sidebarOpen}
            onClick={onToggleSidebar}
            className="telemetry hidden min-h-[36px] items-center gap-2 rounded border border-border bg-bg-elevated px-2.5 py-1.5 text-muted transition-colors hover:text-text lg:inline-flex"
          >
            <PanelLeft className="h-4 w-4" aria-hidden />
            {sidebarOpen ? "Hide filters" : "Filters"}
          </button>
        ) : null}
        <SortMenu value={filters.sort} onChange={(sort) => onChange({ sort })} />
        <SegmentedControl
          ariaLabel="View mode"
          value={filters.view}
          onChange={(view) => onChange({ view })}
          options={VIEW_OPTIONS}
        />
      </div>
    </div>
  );
}
