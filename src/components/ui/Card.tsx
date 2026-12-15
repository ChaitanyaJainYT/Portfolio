import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Elevated surface panel with the Stitch bevel border treatment. */
export function Card({
  children,
  className,
  as: Tag = "div",
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article" | "aside";
  /** Adds hover glow + lift — for cards that act as links/buttons. */
  interactive?: boolean;
}) {
  return (
    <Tag
      className={cn(
        "bevel rounded-lg border border-border bg-surface",
        interactive &&
          "transition-all duration-200 hover:border-accent/60 hover:shadow-[0_0_16px_var(--glow)]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** Card top strip: title left, telemetry/action right. */
export function CardHeader({
  title,
  action,
  className,
}: {
  title: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-b border-border px-4 py-3",
        className,
      )}
    >
      <span className="font-display text-sm font-bold uppercase tracking-wider text-text">{title}</span>
      {action}
    </div>
  );
}

/** Card content padding. */
export function CardBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("p-4", className)}>{children}</div>;
}
