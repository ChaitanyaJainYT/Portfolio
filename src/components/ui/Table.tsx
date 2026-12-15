import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TableColumn<T> {
  key: string;
  header: ReactNode;
  /** Cell renderer; defaults to `String(row[key])`. */
  render?: (row: T) => ReactNode;
  align?: "left" | "right" | "center";
  /** Hide this column below the given breakpoint (responsive tables). */
  hideBelow?: "sm" | "md" | "lg";
  className?: string;
}

const ALIGN = { left: "text-left", right: "text-right", center: "text-center" } as const;
const HIDE = {
  sm: "hidden sm:table-cell",
  md: "hidden md:table-cell",
  lg: "hidden lg:table-cell",
} as const;

/**
 * Data table with the arcade treatment (telemetry header, hairline rows).
 * On small screens columns marked `hideBelow` collapse; wrap in a
 * horizontally scrollable container when nothing can hide.
 */
export function Table<T extends object>({
  columns,
  rows,
  rowKey,
  caption,
  className,
  onRowClick,
}: {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  caption?: string;
  className?: string;
  onRowClick?: (row: T) => void;
}) {
  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <table className="w-full min-w-[36rem] border-collapse text-left">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr className="border-b border-border">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  "telemetry whitespace-nowrap px-3 py-2 text-muted",
                  ALIGN[col.align ?? "left"],
                  col.hideBelow && HIDE[col.hideBelow],
                  col.className,
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                "border-b border-border/60 transition-colors last:border-b-0",
                onRowClick && "cursor-pointer hover:bg-bg-elevated",
              )}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    "px-3 py-3 text-sm text-text",
                    ALIGN[col.align ?? "left"],
                    col.hideBelow && HIDE[col.hideBelow],
                    col.className,
                  )}
                >
                  {col.render
                    ? col.render(row)
                    : String((row as Record<string, unknown>)[col.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
