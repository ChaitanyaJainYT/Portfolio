import { SORT_KEYS, type SortKey } from "@/lib/library-filter";

const LABELS: Record<SortKey, string> = {
  featured: "Featured",
  newest: "Newest",
  oldest: "Oldest",
  impact: "Impact score",
  alpha: "A – Z",
};

/**
 * Sort dropdown (plan §10): native `<select>` for free keyboard/mobile
 * behaviour, arcade-styled to match the Stitch toolbar.
 */
export function SortMenu({
  value,
  onChange,
}: {
  value: SortKey;
  onChange: (next: SortKey) => void;
}) {
  return (
    <label className="flex items-center gap-2">
      <span className="telemetry hidden uppercase text-muted md:inline">Sort by:</span>
      <select
        aria-label="Sort projects"
        value={value}
        onChange={(e) => onChange(e.target.value as SortKey)}
        className="telemetry min-h-[36px] cursor-pointer rounded border border-border bg-bg-elevated px-2.5 py-1.5 text-text focus:border-accent focus:outline-none"
      >
        {SORT_KEYS.map((key) => (
          <option key={key} value={key}>
            {LABELS[key]}
          </option>
        ))}
      </select>
    </label>
  );
}
