import { getSiteConfig } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** Stub — replaced by the full Steam-style library in Phase 5. */
export default function LibraryPage() {
  const site = getSiteConfig();
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 md:px-6 lg:px-10">
      <SectionHeader title={site.sectionTitles.library} kicker="Library Deck" telemetry="Phase 5" />
      <p className="text-muted">Full library view arriving in Phase 5.</p>
    </div>
  );
}
