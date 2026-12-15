import { SectionHeader } from "@/components/ui";
import { UiGallery } from "@/components/dev/UiGallery";

/**
 * Dev-only component gallery (`/dev/ui/`).
 * Visual test harness for the UI library — every primitive in every
 * variant/theme. Not linked from anywhere; safe to delete before launch.
 */
export const metadata = {
  title: "UI Gallery",
  robots: { index: false, follow: false },
};

export default function DevUiPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 md:px-6 lg:px-10">
      <SectionHeader
        title="Component Library"
        kicker="Dev / Ui Gallery"
        telemetry="Every primitive · switch themes in the navbar"
      />
      <UiGallery />
    </div>
  );
}
