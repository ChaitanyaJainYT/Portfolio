"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, User, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";

interface Tab {
  label: string;
  href: string;
  match: string;
  icon: ComponentType<LucideProps>;
}

/** Default tab set — labels arrive as plain data from site.json (server-safe). */
interface NavLabels {
  store: string;
  library: string;
  profile: string;
  contact: string;
}

/**
 * Fixed bottom tab bar for < md (plan §8.2).
 * 44px+ targets, safe-area aware, active tab highlighted.
 * Icons are constructed here (client) because component references
 * cannot cross the server → client prop boundary.
 */
export default function MobileTabBar({ nav }: { nav: NavLabels }) {
  const pathname = usePathname();
  const tabs: Tab[] = [
    { label: nav.store, href: "/", match: "/", icon: Home },
    { label: nav.library, href: "/projects/", match: "/projects", icon: LayoutGrid },
    { label: nav.profile, href: "/about/", match: "/about", icon: User },
    { label: nav.contact, href: "/#contact", match: "/contact", icon: MessageSquare },
  ];

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid grid-cols-4">
        {tabs.map((tab) => {
          const active =
            tab.match === "/" ? pathname === "/" : pathname.startsWith(tab.match);
          const Icon = tab.icon;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 transition-colors",
                  active ? "text-accent" : "text-muted",
                )}
              >
                {/* Always rendered (visibility toggles): an extra element in
                   only one branch breaks hydration of the prerendered 404
                   page when it is served under a matching pathname. */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-4 top-0 h-0.5 bg-accent transition-opacity duration-200",
                    active ? "opacity-100" : "opacity-0",
                  )}
                />
                <Icon className="h-5 w-5" aria-hidden />
                <span className="telemetry text-[10px]">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
