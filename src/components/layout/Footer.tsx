"use client";

import { ArrowUp } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import type { Social } from "@/types";

function socialIcon(type: string, className?: string) {
  switch (type.toLowerCase()) {
    case "github":
      return <GitHubIcon className={className} />;
    case "linkedin":
      return <LinkedInIcon className={className} />;
    default:
      return null;
  }
}

/** Global footer: sign-off, socials, back-to-top (plan §8.4). */
export default function Footer({ socials = [] }: { socials?: Social[] }) {
  const year = new Date().getFullYear();

  const toTop = () => {
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <footer className="border-t border-border bg-bg-elevated">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center md:px-6 lg:px-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <p className="font-display text-sm font-semibold uppercase tracking-wider text-text">
            Thanks for playing 🎮
          </p>
          <div className="flex items-center gap-1">
            {socials.map((s) => {
              const icon = socialIcon(s.type, "h-5 w-5");
              return icon ? (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.type}
                  className="flex h-11 w-11 items-center justify-center rounded text-muted transition-colors hover:bg-surface hover:text-accent"
                >
                  {icon}
                </a>
              ) : null;
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="telemetry text-muted">Built with Next.js · Hosted on GitHub Pages</span>
          <span className="telemetry text-muted">© {year}</span>
          <button
            type="button"
            onClick={toTop}
            className="telemetry flex min-h-[44px] items-center gap-1 rounded px-2 text-muted transition-colors hover:text-accent"
          >
            <ArrowUp className="h-4 w-4" aria-hidden />
            Top
          </button>
        </div>
      </div>
    </footer>
  );
}
