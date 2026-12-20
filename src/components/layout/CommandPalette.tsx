"use client";

import Fuse from "fuse.js";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Download,
  Gamepad2,
  LayoutGrid,
  Mail,
  MousePointer,
  Palette,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { GitHubIcon, Kbd } from "@/components/ui";
import { Modal } from "@/components/ui/Modal";
import { FX_DEFAULTS, loadFx, onFxChange, saveFx, type FxPrefs } from "@/lib/fx";
import { fileHref } from "@/lib/paths";
import { applyTheme, nextTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Slim project shape the server layout passes in — never the full JSON (plan: no content in client bundles). */
export type PaletteProject = {
  slug: string;
  title: string;
  tagline: string;
  tags: string[];
  tech: string[];
  categories: string[];
};

type Option = {
  id: string;
  label: string;
  hint?: string;
  icon: ReactNode;
  /** Internal route — rendered as next/link. */
  href?: string;
  /** Plain anchor (mailto / external / download): no router prefetch. */
  plainHref?: string;
  external?: boolean;
  download?: boolean;
  /** Extra side effect when picked (recents, theme switch…). */
  onSelect?: () => void;
};

type Group = { heading: string; options: Option[] };

const RECENTS_KEY = "arcade-palette-recents";
const RECENTS_MAX = 5;

function loadRecents(): string[] {
  try {
    const raw = localStorage.getItem(RECENTS_KEY);
    const arr: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function saveRecent(slug: string): void {
  try {
    const next = [slug, ...loadRecents().filter((s) => s !== slug)].slice(0, RECENTS_MAX);
    localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
  } catch {
    /* Safari private mode */
  }
}

/** `/` must not hijack typing in fields (or reopen over itself). */
function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT" ||
    target.isContentEditable
  );
}

/**
 * ⌘K / Ctrl+K / `/` command palette (plan §8.3): Fuse.js project search +
 * quick actions, arrow/Enter/Esc keyboard model, focus-trapped dialog with
 * a live result count for screen readers, recents in localStorage.
 * Mounted once in the root layout with slim props.
 */
export default function CommandPalette({
  projects,
  resume,
  github,
  email,
}: {
  projects: PaletteProject[];
  resume?: string;
  github?: string;
  email?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [recents, setRecents] = useState<string[]>([]);
  const [fx, setFx] = useState<FxPrefs>(FX_DEFAULTS);
  const inputRef = useRef<HTMLInputElement>(null);
  const openRef = useRef(false);
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    openRef.current = open;
  }, [open]);
  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);
  /* Settings labels must reflect the live toggles (navbar switches them too). */
  useEffect(() => onFxChange(() => setFx(loadFx())), []);

  const openPalette = useCallback(() => {
    setQuery("");
    setActive(0);
    setRecents(loadRecents());
    setFx(loadFx());
    setOpen(true);
  }, []);
  const closePalette = useCallback(() => setOpen(false), []);

  /* Open triggers: ⌘/Ctrl+K (anywhere), `/` (not in a field), and the
     Navbar's search button (`arcade:open-search`). */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (openRef.current) setOpen(false);
        else openPalette();
        return;
      }
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !openRef.current &&
        // The library list page owns `/` (Phase 5: it focuses the inline
        // filter). Effect ordering can't arbitrate — listeners are added in
        // mount order, which differs for a client-side nav — so decide by
        // route. ⌘K works everywhere.
        pathnameRef.current !== "/projects" &&
        pathnameRef.current !== "/projects/" &&
        !e.defaultPrevented &&
        !isEditable(e.target)
      ) {
        e.preventDefault();
        openPalette();
      }
    };
    const onOpenSearch = () => openPalette();
    window.addEventListener("keydown", onKey);
    window.addEventListener("arcade:open-search", onOpenSearch);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("arcade:open-search", onOpenSearch);
    };
  }, [openPalette]);

  const fuse = useMemo(
    () =>
      new Fuse(projects, {
        // Weighted: a title hit must outrank a mere tech/tag mention, so
        // "azure" surfaces *Azure Monitoring Dashboard* before any project
        // that merely lists Azure in its stack.
        keys: [
          { name: "title", weight: 2 },
          { name: "tagline", weight: 1.5 },
          { name: "tags", weight: 1.2 },
          { name: "tech", weight: 1 },
          { name: "categories", weight: 1 },
        ],
        threshold: 0.4,
        ignoreLocation: true,
      }),
    [projects],
  );

  const groups: Group[] = useMemo(() => {
    // Client-only: nextTheme() reads the document — never run during SSR
    // (the palette is closed there, so nothing renders from this anyway).
    if (!open) return [];
    const q = query.trim().toLowerCase();

    const actions: Option[] = [
      {
        id: "act-library",
        label: "Go to Library",
        hint: "/projects/",
        icon: <LayoutGrid className="h-4 w-4" />,
        href: "/projects/",
      },
    ];
    if (resume) {
      actions.push({
        id: "act-resume",
        label: "Open Resume",
        icon: <Download className="h-4 w-4" />,
        plainHref: fileHref(resume),
        download: true,
      });
    }
    actions.push({
      id: "act-theme",
      label: "Switch theme",
      hint: `now ${nextTheme()}`,
      icon: <Palette className="h-4 w-4" />,
      onSelect: () => applyTheme(nextTheme()),
    });
    if (github) {
      actions.push({
        id: "act-github",
        label: "Open GitHub",
        icon: <GitHubIcon className="h-4 w-4" />,
        plainHref: github,
        external: true,
      });
    }
    if (email) {
      actions.push({
        id: "act-email",
        label: "Email me",
        hint: email,
        icon: <Mail className="h-4 w-4" />,
        plainHref: `mailto:${email}`,
      });
    }

    const actionOpts = q
      ? actions.filter(
          (a) =>
            a.label.toLowerCase().includes(q) || (a.hint ?? "").toLowerCase().includes(q),
        )
      : actions;

    /* Per-effect disable switches (plan §20: extras individually
       disableable) — same prefs the navbar toggle writes. */
    const settings: Option[] = [
      {
        id: "set-sound",
        label: `Sound: ${fx.sound ? "ON" : "OFF"}`,
        hint: "UI blips",
        icon: fx.sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />,
        onSelect: () => saveFx({ sound: !fx.sound }),
      },
      {
        id: "set-cursor",
        label: `Cursor glow: ${fx.cursor ? "ON" : "OFF"}`,
        hint: "desktop only",
        icon: <MousePointer className="h-4 w-4" />,
        onSelect: () => saveFx({ cursor: !fx.cursor }),
      },
      {
        id: "set-transitions",
        label: `Page transitions: ${fx.transitions ? "ON" : "OFF"}`,
        hint: "route fade",
        icon: <ArrowRight className="h-4 w-4" />,
        onSelect: () => saveFx({ transitions: !fx.transitions }),
      },
      {
        id: "set-eggs",
        label: `Easter eggs: ${fx.eggs ? "ON" : "OFF"}`,
        hint: "Konami code…",
        icon: <Sparkles className="h-4 w-4" />,
        onSelect: () => saveFx({ eggs: !fx.eggs }),
      },
    ];
    const settingOpts = q
      ? settings.filter((s) => s.label.toLowerCase().includes(q))
      : settings;

    const toOption = (p: PaletteProject, prefix: string): Option => ({
      id: `${prefix}-${p.slug}`,
      label: p.title,
      hint: p.tagline || p.tech.join(" · "),
      icon: <Gamepad2 className="h-4 w-4 text-accent" />,
      href: `/projects/${p.slug}/`,
      onSelect: () => saveRecent(p.slug),
    });

    const out: Group[] = [];
    if (!q) {
      const recentOpts = recents
        .map((slug) => projects.find((p) => p.slug === slug))
        .filter((p): p is PaletteProject => Boolean(p))
        .map((p) => toOption(p, "recent"));
      if (recentOpts.length > 0) out.push({ heading: "Recent", options: recentOpts });
    }
    if (actionOpts.length > 0) out.push({ heading: "Actions", options: actionOpts });
    if (settingOpts.length > 0) out.push({ heading: "Settings", options: settingOpts });

    const projectOpts = (
      q ? fuse.search(q).map((r) => r.item) : projects
    ).map((p) => toOption(p, "proj"));
    if (projectOpts.length > 0) out.push({ heading: "Projects", options: projectOpts });

    return out;
  }, [open, query, projects, recents, fuse, resume, github, email, fx]);

  const flat = useMemo(
    () => groups.flatMap((g) => g.options),
    [groups],
  );
  const activeIndex = flat.length > 0 ? Math.min(active, flat.length - 1) : -1;
  const activeId = activeIndex >= 0 ? flat[activeIndex].id : undefined;

  useEffect(() => {
    setActive(0);
  }, [query]);

  /* Keep the highlighted row in view while arrowing. */
  useEffect(() => {
    if (!open || !activeId) return;
    document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [open, activeId]);

  const choose = (o: Option) => () => {
    o.onSelect?.();
    closePalette();
  };

  const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (flat.length > 0) setActive((i) => (Math.min(i, flat.length - 1) + 1) % flat.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (flat.length > 0)
        setActive((i) => (Math.min(i, flat.length - 1) - 1 + flat.length) % flat.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(Math.max(flat.length - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      // Every option is a real element (a / Link / button): one code path.
      if (activeId) document.getElementById(activeId)?.click();
    }
  };

  const announcement =
    flat.length === 0 ? "No results" : `${flat.length} result${flat.length === 1 ? "" : "s"}`;

  /* Global index of an option (flat keyboard model over grouped render). */
  const indexOf = (groupIndex: number, optionIndex: number) =>
    groups.slice(0, groupIndex).reduce((n, g) => n + g.options.length, 0) + optionIndex;

  return (
    <Modal
      open={open}
      onClose={closePalette}
      title="Command palette"
      initialFocus={inputRef}
      footer={
        <div className="telemetry flex items-center gap-3 text-[10px] text-muted">
          <span>
            <Kbd>↑</Kbd> <Kbd>↓</Kbd> navigate
          </span>
          <span>
            <Kbd>↵</Kbd> select
          </span>
          <span>
            <Kbd>Esc</Kbd> close
          </span>
        </div>
      }
    >
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded
          aria-controls="palette-list"
          aria-activedescendant={activeId}
          aria-autocomplete="list"
          aria-label="Search projects or commands"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onInputKeyDown}
          placeholder="Search projects or type a command…"
          className="telemetry w-full rounded border border-border bg-bg-elevated py-2.5 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
        />
      </div>

      {/* Live region: announces the result count as the query changes. */}
      <div role="status" className="sr-only">
        {open ? announcement : ""}
      </div>

      <div
        id="palette-list"
        role="listbox"
        aria-label="Command palette results"
        className="-mx-1 mt-2 max-h-[50svh] overflow-y-auto"
      >
        {flat.length === 0 ? (
          <p className="px-2 py-8 text-center text-sm text-muted">
            No matches — try another call sign.
          </p>
        ) : (
          groups.map((g, gi) => (
            <div key={g.heading} role="group" aria-labelledby={`palette-group-${gi}`}>
              <div
                id={`palette-group-${gi}`}
                className="telemetry px-3 pb-1 pt-3 text-[10px] uppercase tracking-widest text-muted"
              >
                {g.heading}
              </div>
              {g.options.map((o, oi) => {
                const idx = indexOf(gi, oi);
                const selected = idx === activeIndex;
                const shared = {
                  id: o.id,
                  role: "option" as const,
                  "aria-selected": selected,
                  tabIndex: -1,
                  className: cn(
                    "mx-1 flex items-center gap-3 rounded px-3 py-2",
                    selected ? "bg-accent/15" : "hover:bg-surface",
                  ),
                  onMouseMove: () => setActive(idx),
                  onClick: choose(o),
                };
                const inner = (
                  <>
                    <span className="text-accent">{o.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-text">{o.label}</span>
                      {o.hint ? (
                        <span className="block truncate text-xs text-muted">{o.hint}</span>
                      ) : null}
                    </span>
                    <ArrowRight
                      aria-hidden
                      className={cn(
                        "h-3.5 w-3.5 shrink-0 text-accent transition-opacity",
                        selected ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </>
                );
                if (o.plainHref) {
                  return (
                    <a
                      key={o.id}
                      href={o.plainHref}
                      target={o.external ? "_blank" : undefined}
                      rel={o.external ? "noopener noreferrer" : undefined}
                      download={o.download || undefined}
                      {...shared}
                    >
                      {inner}
                    </a>
                  );
                }
                return (
                  <Link key={o.id} href={o.href ?? "#"} {...shared}>
                    {inner}
                  </Link>
                );
              })}
            </div>
          ))
        )}
      </div>
    </Modal>
  );
}
