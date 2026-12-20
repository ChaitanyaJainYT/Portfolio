"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Gamepad2, Search, Download, Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";
import ThemeSwitcher from "./ThemeSwitcher";
import { Button, IconButton, Kbd } from "@/components/ui";
import { loadFx, onFxChange, saveFx } from "@/lib/fx";
import { playBlip } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { NavLink } from "@/types";

function isActive(pathname: string, link: NavLink): boolean {
  if (link.match === "/") return pathname === "/";
  if (link.match === "/#contact") return false; // hash links never "active" via pathname
  return pathname === link.match || pathname.startsWith(link.match + "/");
}

/** Fixed launcher navbar: logo · center tabs · search / theme / resume (plan §8.1). */
export default function Navbar({
  handle,
  links,
  resume,
}: {
  handle: string;
  links: NavLink[];
  resume?: string;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Sound toggle (plan §13: navbar switch, default OFF, never autoplay) */
  useEffect(() => {
    setSound(loadFx().sound);
    return onFxChange(() => setSound(loadFx().sound));
  }, []);

  const toggleSound = () => {
    const next = saveFx({ sound: !sound }).sound;
    setSound(next);
    if (next) playBlip("click"); // audible confirmation the moment it's on
  };

  const openSearch = () => {
    window.dispatchEvent(new CustomEvent("arcade:open-search"));
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur-md transition-[height] duration-200",
        scrolled ? "h-14" : "h-16",
      )}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6 lg:px-10">
        <Link href="/" className="flex min-h-[44px] items-center gap-2" aria-label={`${handle} — home`}>
          <Gamepad2 className="h-6 w-6 shrink-0 text-accent" aria-hidden />
          <span className="truncate font-display text-sm font-bold tracking-widest text-text lg:text-base">
            {handle}
          </span>
        </Link>

        {/* Center tabs — desktop */}
        <nav aria-label="Primary" className="hidden md:flex md:items-center md:gap-1">
          {links.map((link) => {
            const active = isActive(pathname, link);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-[44px] items-center px-2.5 font-display text-sm font-semibold uppercase tracking-wider transition-colors lg:px-3",
                  active ? "text-accent" : "text-muted hover:text-text",
                )}
              >
                {link.label}
                {/* Always rendered (visibility toggles) so the static 404
                    page hydrates cleanly at any pathname — an extra
                    element here would be a structural hydration mismatch.
                    Visibility is pinned by the `.nav-underline` rules in
                    globals.css: framer's layoutId handoff leaves an inline
                    `opacity: 1` on spans that lost the underline, which
                    would beat these classes and stick around forever. */}
                <motion.span
                  layoutId={active ? "nav-underline" : undefined}
                  className={cn(
                    "nav-underline absolute inset-x-2 bottom-0 h-0.5 bg-accent transition-opacity duration-200",
                    active ? "opacity-100" : "opacity-0",
                  )}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <IconButton
            icon={<Search className="h-4 w-4 shrink-0" />}
            /* Visible children ("Launch Command", "⌘K") must be a contiguous
               token subsequence of the accessible name, OUTSIDE parentheses
               (axe strips parentheticals) — label-content-name-mismatch. */
            label="Open search — Launch Command ⌘K"
            variant="outline"
            onClick={openSearch}
            className="w-auto gap-2 px-3"
          >
            <span className="telemetry hidden xl:inline">Launch Command</span>
            <Kbd className="hidden sm:inline-block">⌘K</Kbd>
          </IconButton>

          <ThemeSwitcher />

          {/* Wrapper span (same CSS-order rule as the resume button below):
              hidden below lg — at 768px the action row overflows by one
              button's width. Tablet/mobile users get the same toggle in the
              command palette's Settings group. */}
          <span className="hidden lg:inline-flex">
            <IconButton
              icon={
                sound ? (
                  <Volume2 className="h-4 w-4 shrink-0" />
                ) : (
                  <VolumeX className="h-4 w-4 shrink-0" />
                )
              }
              label={sound ? "Sound on — click to mute" : "Sound off — click to enable"}
              aria-pressed={sound}
              variant="outline"
              onClick={toggleSound}
            />
          </span>

          {resume ? (
            /* Wrapper (not Button className) — `hidden` + `inline-flex` on one
               element is a CSS-order coin flip; Tailwind emits .inline-flex
               after .hidden, which left this visible at 360px (viewport check). */
            <span className="hidden sm:inline-flex">
              <Button href={resume} download variant="primary">
                <Download className="h-4 w-4" aria-hidden />
                Resume
              </Button>
            </span>
          ) : null}
        </div>
      </div>
    </header>
  );
}
