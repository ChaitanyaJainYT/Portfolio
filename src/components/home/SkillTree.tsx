"use client";

import { useId, useState } from "react";
import {
  ChevronDown,
  Cloud,
  Code,
  Database,
  LayoutGrid,
  Layers,
  Server,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { Card, LevelPips } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { SkillGroup } from "@/types";

/** Group icon keys from skills.json → Lucide glyphs (missing key = Layers, no warning). */
const GROUP_ICONS: Record<string, LucideIcon> = {
  cloud: Cloud,
  code: Code,
  layout: LayoutGrid,
  server: Server,
  database: Database,
  tool: Wrench,
};

/**
 * Mastery skill tree (plan §9.4): one card per group with 5-pip level bars
 * and years-used telemetry. Mobile renders an accordion (first group open,
 * `md:hidden` toggles); desktop always shows every card expanded — pure CSS
 * via `hidden md:block`, so there is no hydration flash either way.
 */
export function SkillTree({
  groups,
  className,
}: {
  groups: SkillGroup[];
  className?: string;
}) {
  const uid = useId();
  const [open, setOpen] = useState<number[]>([0]);
  const toggle = (i: number) =>
    setOpen((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  if (groups.length === 0) return null;

  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3", className)}>
      {groups.map((group, i) => {
        const Icon = GROUP_ICONS[group.icon ?? ""] ?? Layers;
        const isOpen = open.includes(i);
        const bodyId = `${uid}group-${i}`;
        return (
          <Card key={group.name} className="overflow-hidden">
            {/* Desktop header — static, always expanded */}
            <div className="hidden items-center gap-2 border-b border-border px-4 py-3 md:flex">
              <Icon className="h-4 w-4 shrink-0 text-accent" aria-hidden />
              <span className="min-w-0 truncate font-display text-sm font-bold uppercase tracking-wider text-text">
                {group.name}
              </span>
              <span className="telemetry ml-auto shrink-0 text-muted">
                {group.skills.length} perks
              </span>
            </div>

            {/* Mobile accordion toggle */}
            <button
              type="button"
              onClick={() => toggle(i)}
              aria-expanded={isOpen}
              aria-controls={bodyId}
              className={cn(
                "flex w-full items-center gap-2 px-4 py-3 md:hidden",
                isOpen && "border-b border-border",
              )}
            >
              <Icon className="h-4 w-4 shrink-0 text-accent" aria-hidden />
              <span className="min-w-0 truncate font-display text-sm font-bold uppercase tracking-wider text-text">
                {group.name}
              </span>
              <ChevronDown
                className={cn(
                  "ml-auto h-4 w-4 shrink-0 text-muted transition-transform duration-200",
                  isOpen && "rotate-180 text-accent",
                )}
                aria-hidden
              />
            </button>

            <ul id={bodyId} className={cn("divide-y divide-border", isOpen ? "" : "hidden md:block")}>
              {group.skills.map((skill) => (
                <li key={skill.key} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text">{skill.label}</p>
                    {skill.yearsUsed != null ? (
                      <p className="telemetry mt-0.5 text-muted">{skill.yearsUsed} yrs</p>
                    ) : null}
                  </div>
                  <LevelPips level={skill.level} label={skill.label} className="shrink-0" />
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}
