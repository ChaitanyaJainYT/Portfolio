import Link from "next/link";
import { Play, Download } from "lucide-react";
import { getProfile } from "@/lib/content";
import { withBase } from "@/lib/paths";

/**
 * Phase 1 placeholder home — a minimal "Press Start" hero so the shell can be
 * verified in the browser. Replaced in Phase 3 (Hero + ProfileCard + LibraryPreview).
 */
export default function HomePage() {
  const profile = getProfile();

  return (
    <section className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-[1440px] flex-col justify-center gap-6 px-4 py-16 md:px-6 lg:px-10">
      <p className="telemetry flex flex-wrap items-center gap-2 text-success">
        <span aria-hidden className="inline-block h-2 w-2 animate-pulse rounded-full bg-success" />
        Player One Ready
        <span aria-hidden className="text-border">::</span>
        <span className="text-accent">{profile.handle}</span>
      </p>

      <h1 className="max-w-4xl font-display text-[clamp(2.25rem,7vw,5rem)] font-bold uppercase leading-[1.05] tracking-tight">
        {profile.headline}
      </h1>

      <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
        {profile.subheadline}
      </p>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/projects/"
          className="inline-flex min-h-[48px] items-center gap-2 rounded bg-accent px-6 font-display text-sm font-bold uppercase tracking-wider text-bg shadow-[0_0_20px_var(--glow)] transition-all hover:bg-accent-2 hover:text-white active:scale-[0.97]"
        >
          <Play className="h-4 w-4" aria-hidden fill="currentColor" />
          Explore Library
        </Link>
        <a
          href={withBase(profile.resume ?? "/resume/Chaitanya-Resume.pdf")}
          download
          className="inline-flex min-h-[48px] items-center gap-2 rounded border border-accent/60 bg-surface px-6 font-display text-sm font-bold uppercase tracking-wider text-text transition-all hover:border-accent hover:bg-bg-elevated active:scale-[0.97]"
        >
          <Download className="h-4 w-4" aria-hidden />
          Resume
        </a>
      </div>
    </section>
  );
}
