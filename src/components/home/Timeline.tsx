"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Award, Briefcase, Flag, GraduationCap, type LucideIcon } from "lucide-react";
import { Badge, Card, SectionHeader } from "@/components/ui";
import { cn, formatMonthRange } from "@/lib/utils";
import type { TimelineItem } from "@/types";

const TYPE_ICONS: Record<TimelineItem["type"], LucideIcon> = {
  work: Briefcase,
  education: GraduationCap,
  milestone: Flag,
  award: Award,
};

const TYPE_LABEL: Record<TimelineItem["type"], string> = {
  work: "Work",
  education: "Education",
  milestone: "Milestone",
  award: "Award",
};

/** A quest is "in progress" only for open-ended work entries. */
function isInProgress(item: TimelineItem): boolean {
  return !item.end && item.type === "work";
}

/**
 * Campaign quest log (plan §9.6, mockup §4): left-rail vertical timeline
 * with COMPLETED / IN PROGRESS tags, summary and a LOOT & STACK highlight
 * list. The accent rail fills with scroll (Framer `useScroll` + `scaleY`);
 * under `prefers-reduced-motion` the `.timeline-fill` CSS override pins it
 * to full height (branching on `reduce` in `style` here would serialize a
 * different transform than the server render and break hydration).
 */
export function Timeline({ items, title }: { items: TimelineItem[]; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.6"] });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  if (items.length === 0) return null;

  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="cv-skip mx-auto max-w-[1440px] px-4 py-12 md:px-6 lg:px-10"
    >
      <SectionHeader
        id="timeline-heading"
        title={title}
        kicker="// Primary missions timeline"
        telemetry={`${items.length} quests`}
      />

      <div ref={ref} className="relative">
        {/* Base rail */}
        <span aria-hidden className="absolute bottom-3 left-[7px] top-3 w-px bg-border" />
        {/* Scroll-linked fill (pinned full-height under reduced motion via
            the `.timeline-fill` media-query override in globals.css) */}
        <motion.span
          aria-hidden
          style={{ scaleY }}
          className="timeline-fill absolute bottom-3 left-[7px] top-3 w-px origin-top bg-accent shadow-[0_0_8px_var(--glow)]"
        />

        <ol className="space-y-5">
          {items.map((item) => {
            const inProgress = isInProgress(item);
            const Icon = TYPE_ICONS[item.type];
            return (
              <li key={`${item.start}-${item.title}`} className="relative pl-8">
                {/* Tracker pin on the rail */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-0 top-5 h-3.5 w-3.5 rounded-full border-2",
                    inProgress
                      ? "border-accent bg-accent shadow-[0_0_8px_var(--glow)]"
                      : item.type === "work"
                        ? "border-success bg-success"
                        : "border-border bg-bg-elevated",
                  )}
                />
                <Card className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={inProgress ? "accent" : "success"}>
                        {inProgress ? "In progress" : "Completed"}
                      </Badge>
                      <span className="telemetry text-muted">
                        {formatMonthRange(item.start, item.end)}
                      </span>
                    </div>
                    <span className="telemetry flex items-center gap-1 text-muted">
                      <Icon className="h-3.5 w-3.5" aria-hidden />
                      {TYPE_LABEL[item.type]}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-base font-bold uppercase tracking-wide text-text sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="telemetry mt-1 text-accent">{item.org}</p>

                  {item.summary ? (
                    <p className="mt-2 text-sm leading-relaxed text-muted">{item.summary}</p>
                  ) : null}

                  {item.highlights.length > 0 ? (
                    <div className="mt-3 border-t border-border pt-3">
                      <p className="telemetry mb-1.5 text-muted">Loot & stack</p>
                      <ul className="flex flex-wrap gap-1.5">
                        {item.highlights.map((highlight) => (
                          <li
                            key={highlight}
                            className="rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-xs text-text"
                          >
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </Card>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
