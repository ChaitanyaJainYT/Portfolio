import { CalendarClock, Cpu, GitBranch, Layers, type LucideIcon } from "lucide-react";
import { getStats } from "@/lib/content";
import { Card, Counter, ScrollReveal } from "@/components/ui";

/**
 * Stat strip (plan §9.7): four launcher-style stat tiles with count-up
 * numbers. Values come from getStats() — profile.stats wins, everything
 * else is computed from content (never hardcoded here).
 */
export function StatStrip() {
  const stats = getStats();

  const cards: { label: string; value: number; Icon: LucideIcon }[] = [
    { label: "Projects shipped", value: stats.projectsBuilt, Icon: Layers },
    { label: "Technologies", value: stats.technologies, Icon: Cpu },
  ];
  if (stats.yearsExperience != null) {
    cards.push({ label: "Years building", value: stats.yearsExperience, Icon: CalendarClock });
  }
  if (stats.contributions != null) {
    cards.push({ label: "Contributions", value: stats.contributions, Icon: GitBranch });
  }

  return (
    <section
      /* Distinct from the "Performance Benchmarks" section's heading-derived
         landmark name — axe landmark-unique flags identical role+name. */
      aria-label="Career stats"
      className="cv-skip mx-auto max-w-[1440px] px-4 pt-8 md:px-6 lg:px-10"
    >
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map(({ label, value, Icon }, i) => (
          <ScrollReveal key={label} delay={i * 0.06}>
            <Card className="flex h-full flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
              <span
                aria-hidden
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-accent/30 bg-accent/10 text-accent"
              >
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-xl font-bold leading-none text-text sm:text-2xl">
                  <Counter value={value} />
                </p>
                <p className="telemetry mt-1.5 text-muted sm:truncate">{label}</p>
              </div>
            </Card>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
