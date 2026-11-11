"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Gamepad2, Search, Download } from "lucide-react";
import { motion } from "framer-motion";
import ThemeSwitcher from "./ThemeSwitcher";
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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
          <span className="truncate font-display text-sm font-bold tracking-widest text-text sm:text-base">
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
                  "relative flex min-h-[44px] items-center px-3 font-display text-sm font-semibold uppercase tracking-wider transition-colors",
                  active ? "text-accent" : "text-muted hover:text-text",
                )}
              >
                {link.label}
                {active ? (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute inset-x-2 bottom-0 h-0.5 bg-accent"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Open search (Command+K)"
            className="flex h-11 items-center gap-2 rounded border border-border bg-bg-elevated px-3 text-muted transition-colors hover:border-accent/60 hover:text-text"
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden />
            <span className="telemetry hidden xl:inline">Launch Command</span>
            <kbd className="telemetry hidden rounded border border-border bg-surface px-1 py-0.5 text-[10px] text-muted sm:inline-block">
              ⌘K
            </kbd>
          </button>

          <ThemeSwitcher />

          {resume ? (
            <a
              href={resume}
              download
              className="hidden min-h-[44px] items-center gap-2 rounded bg-accent px-4 font-display text-sm font-bold uppercase tracking-wider text-bg shadow-[0_0_20px_var(--glow)] transition-all hover:bg-accent-2 hover:text-white active:scale-[0.97] sm:inline-flex"
            >
              <Download className="h-4 w-4" aria-hidden />
              Resume
            </a>
          ) : null}
        </div>
      </div>
    </header>
  );
}
