import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Elevated surface panel with the Stitch bevel border treatment. */
export function Card({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article" | "aside";
}) {
  return (
    <Tag className={cn("bevel rounded-lg border border-border bg-surface", className)}>{children}</Tag>
  );
}
