"use client";

import { ArrowUp } from "lucide-react";
import { IconButton, SocialIcon } from "@/components/ui";
import type { Social } from "@/types";

/** Global footer: sign-off, socials, back-to-top (plan §8.4). */
export default function Footer({ socials = [] }: { socials?: Social[] }) {
  const year = new Date().getFullYear();

  const toTop = () => {
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <footer className="cv-skip border-t border-border bg-bg-elevated">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center md:px-6 lg:px-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <p className="font-display text-sm font-semibold uppercase tracking-wider text-text">
            Thanks for playing 🎮
          </p>
          <div className="flex items-center gap-1">
            {socials.map((s) => (
              <IconButton
                key={s.url}
                href={s.url}
                label={s.type}
                variant="ghost"
                icon={<SocialIcon type={s.type} className="h-5 w-5" />}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="telemetry text-muted">Built with Next.js · Hosted on GitHub Pages</span>
          <span className="telemetry text-muted">© {year}</span>
          <IconButton
            icon={<ArrowUp className="h-4 w-4" />}
            label="Back to top"
            variant="ghost"
            onClick={toTop}
            className="w-auto gap-1 px-2"
          >
            <span className="telemetry">Top</span>
          </IconButton>
        </div>
      </div>
    </footer>
  );
}
