import { getProfile, getSiteConfig } from "@/lib/content";
import { Card, ScrollReveal, SectionHeader } from "@/components/ui";

/**
 * Current loadout (plan §12, mockup §2): the `profile.loadout` bento deck
 * — one card per slot, numbered in order. Renders nothing when the field
 * is absent (it is optional in the schema).
 */
export function Loadout() {
  const profile = getProfile();
  const items = profile.loadout ?? [];
  if (items.length === 0) return null;

  const site = getSiteConfig();

  return (
    <section aria-labelledby="loadout-heading" className="mt-12">
      <SectionHeader
        id="loadout-heading"
        title={site.sectionTitles.loadout ?? "Current Loadout"}
        kicker="// Equipment & runtime rig"
        telemetry={`${items.length} slots`}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item, i) => (
          <ScrollReveal key={item.label} delay={i * 0.05} className="h-full">
            <Card className="h-full p-4">
              <p className="telemetry truncate text-muted">
                Slot {String(i + 1).padStart(2, "0")} · {item.label}
              </p>
              <p className="mt-2 font-display text-sm font-bold uppercase tracking-wide text-text">
                {item.value}
              </p>
              {item.note ? (
                <p className="mt-1 text-xs leading-relaxed text-muted">{item.note}</p>
              ) : null}
            </Card>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
