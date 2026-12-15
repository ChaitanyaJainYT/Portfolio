import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Vertical list with hairline dividers (activity feed, meta rows, settings). */
export function List({
  children,
  className,
  as: Tag = "ul",
}: {
  children: ReactNode;
  className?: string;
  as?: "ul" | "ol" | "div";
}) {
  return (
    <Tag className={cn("divide-y divide-border/60", className)}>{children}</Tag>
  );
}

/**
 * One list row: optional leading icon, title + description, optional
 * right-side meta/action. Rows with `href` are a single focusable link
 * (stretched-link pattern) unless `action` is provided.
 */
export function ListItem({
  icon,
  title,
  description,
  meta,
  action,
  href,
  className,
  titleClassName,
}: {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  href?: string;
  className?: string;
  titleClassName?: string;
}) {
  const content = (
    <>
      {icon ? (
        <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-border bg-bg-elevated text-accent">
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className={cn("block truncate text-sm font-semibold text-text", titleClassName)}>
          {title}
        </span>
        {description ? (
          <span className="mt-0.5 block text-sm text-muted">{description}</span>
        ) : null}
      </span>
      {meta ? <span className="telemetry shrink-0 text-muted">{meta}</span> : null}
      {action}
    </>
  );

  const base = "flex items-center gap-3 px-3 py-3 transition-colors";

  if (href && !action) {
    return (
      <li className={className}>
        <a href={href} className={cn(base, "hover:bg-bg-elevated")}>
          {content}
        </a>
      </li>
    );
  }

  return (
    <li className={cn(base, "hover:bg-bg-elevated", className)}>
      {content}
    </li>
  );
}
