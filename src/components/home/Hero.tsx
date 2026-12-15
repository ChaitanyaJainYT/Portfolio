import type { ReactNode } from "react";
import { Download, Play } from "lucide-react";
import { getProfile } from "@/lib/content";
import { Button } from "@/components/ui";
import { BackgroundFX } from "./BackgroundFX";
import { BootReveal } from "./BootReveal";
import { HexAvatar } from "./HexAvatar";

/**
 * Hero — "Press Start" (plan §9.1, mockup proportions per D12): a compact
 * launcher band, not a forced full-height screen. Copy comes from
 * profile.json only (plan §5.7).
 *
 * `children` is the full ProfileCard — passed in by the page (server →
 * server) so this component stays free of fs/content imports beyond the
 * profile read.
 */
export function Hero({ children }: { children?: ReactNode }) {
  const profile = getProfile();

  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <BackgroundFX />

      <div className="relative mx-auto grid max-w-[1440px] items-start gap-8 px-4 pb-12 pt-8 md:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10 lg:px-10 lg:pb-16 lg:pt-12">
        <div className="min-w-0">
          {/* Compact player badge — above the title on mobile (plan §9.1) */}
          <div className="mb-6 flex items-center gap-3 self-start rounded-lg border border-border bg-surface/70 p-2 pr-4 backdrop-blur lg:hidden">
            <HexAvatar size={56} />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold uppercase tracking-wide">
                {profile.name}
              </p>
              {profile.rank ? (
                <p className="telemetry truncate text-accent">{profile.rank}</p>
              ) : null}
            </div>
          </div>

          <p className="telemetry mb-4 flex flex-wrap items-center gap-2 text-success">
            <span
              aria-hidden
              className="inline-block h-2 w-2 animate-pulse rounded-full bg-success"
            />
            Player One Ready
            <span aria-hidden className="text-border">::</span>
            <span aria-hidden className="text-muted">Insert Coin</span>
          </p>

          <h1 className="font-display text-[clamp(2rem,6vw,4.25rem)] font-bold uppercase leading-[1.05] tracking-tight">
            <BootReveal
              text={profile.handle}
              className="bg-[linear-gradient(100deg,#ffffff_5%,var(--accent)_55%,#66c0f4_95%)] bg-clip-text text-transparent"
            />
          </h1>

          <p className="mt-3 max-w-2xl text-base font-semibold text-text/90 sm:text-lg">
            {profile.headline}
          </p>
          {profile.subheadline ? (
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
              {profile.subheadline}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="/projects/" size="lg">
              <Play className="h-4 w-4" aria-hidden />
              Explore Library
            </Button>
            {profile.resume ? (
              /* Raw path — Button renders next/link, which applies basePath
                 itself (paths.ts rule; withBase here would double-prefix) */
              <Button href={profile.resume} download variant="secondary" size="lg">
                <Download className="h-4 w-4" aria-hidden />
                Resume
              </Button>
            ) : null}
          </div>

          {profile.nowPlaying ? (
            <div className="mt-6 overflow-hidden rounded border border-border bg-surface/60 py-1.5 backdrop-blur">
              <div className="marquee-track flex">
                <span className="telemetry flex shrink-0 items-center gap-2 pr-12 text-muted">
                  <span aria-hidden className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
                  {profile.nowPlaying}
                </span>
                <span
                  aria-hidden
                  className="telemetry flex shrink-0 items-center gap-2 pr-12 text-muted"
                >
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
                  {profile.nowPlaying}
                </span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Full profile card — desktop column (rendered by the page) */}
        {children ? <div className="w-full min-w-0">{children}</div> : null}
      </div>
    </section>
  );
}
