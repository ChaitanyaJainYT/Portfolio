"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Info,
  Pause,
  Play,
} from "lucide-react";
import type { NormalizedProject } from "@/lib/schemas";
import { withBase } from "@/lib/paths";
import { CoverArt } from "@/components/art/CoverArt";
import {
  Button,
  GitHubIcon,
  IconButton,
  SectionHeader,
  StatusPill,
} from "@/components/ui";
import { cn } from "@/lib/utils";

const SLIDE_MS = 6000;

/**
 * Featured & Recommended carousel (plan §9.2): Steam-style split — big
 * banner (≈70%) + queue rail whose items preview on hover/focus. Mobile
 * gets a single swipeable card with dots. Autoplay every 6s, paused on
 * hover/focus/touch-grace/offscreen/manual toggle, never under reduced
 * motion. All copy and data arrive as props from the server page.
 */
export function FeaturedCarousel({
  title,
  projects,
}: {
  title: string;
  projects: NormalizedProject[];
}) {
  const n = projects.length;
  const reduce = useReducedMotion();

  const [index, setIndex] = useState(0);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [touchPaused, setTouchPaused] = useState(false);
  const [inView, setInView] = useState(true);

  const regionRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchGrace = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* Structure (pause button, dots, timer strips, queue label) keys off
     `autoplayAvailable` only — it must NOT depend on `reduce`, or the SSR
     HTML and a reduced-motion client render different DOM (React #418).
     Reduced motion hides the autoplay-only chrome via `motion-reduce:hidden`
     (CSS) and stops the timer via `autoplayLive` (a timer never serializes). */
  const autoplayAvailable = n > 1;
  const autoplayLive = autoplayAvailable && !reduce;
  const interactionPaused =
    manuallyPaused || hoverPaused || focusPaused || !inView || touchPaused;
  const paused = !autoplayLive || interactionPaused;

  const goTo = useCallback(
    (i: number) => setIndex(((i % n) + n) % n),
    [n],
  );
  const next = useCallback(() => setIndex((i) => (i + 1) % n), [n]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + n) % n), [n]);

  /* Autoplay — timer restarts whenever index or pause state changes. */
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % n), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [paused, index, n]);

  /* Pause while the section is offscreen (plan §9.2). */
  useEffect(() => {
    const el = regionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Touch: pause immediately, resume a few seconds after the last touch so
     a swipe doesn't fight the reader (manual pause still wins). */
  const noteTouch = useCallback(() => {
    setTouchPaused(true);
    if (touchGrace.current) clearTimeout(touchGrace.current);
    touchGrace.current = setTimeout(() => setTouchPaused(false), 5000);
  }, []);
  useEffect(
    () => () => {
      if (touchGrace.current) clearTimeout(touchGrace.current);
    },
    [],
  );

  const onTouchStart = (e: React.TouchEvent) => {
    noteTouch();
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start == null) return;
    const dx = e.changedTouches[0]?.clientX ?? start - start;
    if (Math.abs(dx) >= 48) {
      if (dx < 0) next();
      else prev();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  if (n === 0) return null;

  const project = projects[index];
  const metrics = Object.entries(project.metrics).slice(0, 2);
  const progressStyle = {
    animation: `carousel-progress ${SLIDE_MS}ms linear`,
    /* Interaction-only: must stay independent of `reduce` so the inline
       style matches the server render (frozen under reduced motion by the
       `motion-reduce:hidden` class below, not by this value). */
    animationPlayState: interactionPaused ? ("paused" as const) : ("running" as const),
  };

  const bannerMedia = project.hero ?? project.cover;

  return (
    <section
      ref={regionRef}
      id="featured"
      role="region"
      aria-roledescription="carousel"
      aria-label={title}
      className="cv-skip mx-auto max-w-[1440px] px-4 py-8 md:px-6 lg:px-10"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocus={() => setFocusPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocusPaused(false);
        }
      }}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <SectionHeader
        title={title}
        telemetry={
          <span className="flex items-center gap-2">
            Store stream active
            <span
              aria-hidden
              className="inline-block h-2 w-2 animate-pulse rounded-full bg-success"
            />
          </span>
        }
      />

      <div className="grid gap-4 rounded-xl border border-border bg-surface p-3 md:p-4 lg:grid-cols-12">
        {/* ---------------- Main banner (≈70%) ---------------- */}
        <div className="relative flex flex-col overflow-hidden rounded-lg border border-border bg-bg-elevated lg:col-span-8">
          <div className="relative h-[340px] overflow-hidden sm:h-[400px] md:h-[460px]">
            {/* Slide content */}
            <div
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${n}`}
              className="absolute inset-0"
            >
              {bannerMedia ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={withBase(bannerMedia)}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <CoverArt
                  title={project.title}
                  variant="hero"
                  category={project.categories[0]}
                  status={project.status}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-bg-elevated via-bg-elevated/50 to-transparent" />

              {/* Badges */}
              <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                <StatusPill
                  status={project.status}
                  className="bg-bg/85 backdrop-blur"
                />
                {project.version ? (
                  <span className="telemetry rounded border border-border bg-bg/85 px-2 py-1 text-muted backdrop-blur">
                    {project.version.startsWith("v")
                      ? project.version
                      : `v${project.version}`}
                  </span>
                ) : null}
              </div>

              {/* Key details */}
              <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
                <div className="mb-2 flex items-center gap-1" aria-hidden>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg
                      key={star}
                      viewBox="0 0 24 24"
                      className="h-4 w-4 md:h-5 md:w-5"
                      fill={star <= project.impactScore ? "#f5c518" : "none"}
                      stroke={star <= project.impactScore ? "#f5c518" : "#64748b"}
                      strokeWidth="2"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ))}
                  <span className="telemetry ml-1.5 text-muted">
                    <span className="sr-only">Impact rating </span>
                    {project.impactScore} / 5 Impact Score
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold uppercase leading-tight text-text md:text-3xl">
                  {project.title}
                </h3>
                <p className="mt-1 line-clamp-2 max-w-2xl text-sm leading-relaxed text-muted">
                  {project.description}
                </p>
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {project.tech.slice(0, 4).map((tech) => (
                    <li
                      key={tech}
                      className="telemetry rounded border border-border bg-bg/80 px-2 py-1 text-text backdrop-blur"
                    >
                      {tech}
                    </li>
                  ))}
                  {project.tech.length > 4 ? (
                    <li className="telemetry rounded border border-border bg-bg/80 px-2 py-1 text-muted backdrop-blur">
                      +{project.tech.length - 4}
                    </li>
                  ) : null}
                </ul>
              </div>
            </div>

            {/* Arrows — centered on desktop; lifted above the text block on
               mobile, where the overlay copy starts halfway down the media. */}
            <div className="absolute left-2 top-24 md:top-1/2 md:-translate-y-1/2">
              <IconButton
                icon={<ChevronLeft className="h-5 w-5" />}
                label="Previous featured project"
                variant="outline"
                className="bg-bg/80 backdrop-blur hover:bg-bg-elevated"
                onClick={prev}
              />
            </div>
            <div className="absolute right-2 top-24 md:top-1/2 md:-translate-y-1/2">
              <IconButton
                icon={<ChevronRight className="h-5 w-5" />}
                label="Next featured project"
                variant="outline"
                className="bg-bg/80 backdrop-blur hover:bg-bg-elevated"
                onClick={next}
              />
            </div>

            {/* Pause / play (accessibility, plan §9.2) — hidden under
                reduced motion, where autoplay never runs (CSS keeps the
                DOM identical for hydration) */}
            {autoplayAvailable ? (
              <div className="absolute right-3 top-3 motion-reduce:hidden">
                <IconButton
                  icon={
                    manuallyPaused ? (
                      <Play className="h-4 w-4" />
                    ) : (
                      <Pause className="h-4 w-4" />
                    )
                  }
                  label={manuallyPaused ? "Resume autoplay" : "Pause autoplay"}
                  aria-pressed={manuallyPaused}
                  variant="outline"
                  className="bg-bg/85 backdrop-blur"
                  onClick={() => setManuallyPaused((p) => !p)}
                />
              </div>
            ) : null}
          </div>

          {/* Action footer */}
          <div className="flex flex-col gap-3 border-t border-border bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
              <Button href={`/projects/${project.slug}/`} variant="secondary">
                <Info className="h-4 w-4" aria-hidden />
                View Details
              </Button>
              {project.demo ? (
                <Button
                  href={project.demo}
                  external
                  aria-label={`Live Demo — ${project.title} (opens in a new tab)`}
                >
                  <ExternalLink className="h-4 w-4" aria-hidden />
                  Live Demo
                </Button>
              ) : null}
              {project.repo ? (
                <IconButton
                  href={project.repo}
                  external
                  icon={<GitHubIcon className="h-5 w-5" />}
                  label="View source on GitHub (opens in a new tab)"
                  variant="outline"
                  tooltip
                />
              ) : null}
            </div>
            {metrics.length > 0 ? (
              <div className="telemetry flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
                {metrics.map(([label, value]) => (
                  <span key={label}>
                    {label}: <span className="text-accent">{value}</span>
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {/* Slide timer progress (bottom edge) */}
          <div className="h-1 w-full bg-bg" aria-hidden>
            {autoplayAvailable ? (
              <div
                key={index}
                className="h-full bg-accent motion-reduce:hidden"
                style={progressStyle}
              />
            ) : null}
          </div>
        </div>

        {/* ---------------- Queue rail (desktop) ---------------- */}
        <div className="hidden lg:col-span-4 lg:flex lg:flex-col lg:gap-2">
          <div className="telemetry flex items-center justify-between px-1 text-muted">
            <span>Upcoming in queue</span>
            {autoplayAvailable ? (
              <span
                className={cn(
                  "motion-reduce:hidden",
                  manuallyPaused ? "text-warn" : "text-accent",
                )}
              >
                {manuallyPaused ? "Paused" : "Autoplay (6s)"}
              </span>
            ) : null}
          </div>

          {projects.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              aria-current={i === index ? "true" : undefined}
              onClick={() => goTo(i)}
              onMouseEnter={() => goTo(i)}
              onFocus={() => goTo(i)}
              className={cn(
                "group relative overflow-hidden rounded border p-2.5 text-left transition-colors",
                i === index
                  ? "border-accent/60 bg-bg-elevated shadow-[0_0_12px_var(--glow)]"
                  : "border-border bg-surface hover:bg-bg-elevated",
              )}
            >
              <span className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="relative block h-12 w-16 shrink-0 overflow-hidden rounded border border-border bg-bg-elevated"
                >
                  {item.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={withBase(item.cover)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <CoverArt
                      title={item.title}
                      variant="shot"
                      category={item.categories[0]}
                    />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "truncate font-display text-sm font-semibold",
                        i === index
                          ? "text-text"
                          : "text-muted group-hover:text-text",
                      )}
                    >
                      {item.title}
                    </span>
                    <span className="telemetry shrink-0 text-warn">
                      <span aria-hidden>★ </span>
                      {item.impactScore}
                      <span className="sr-only"> impact rating</span>
                    </span>
                  </span>
                  <span className="telemetry block truncate text-muted">
                    {item.tech.slice(0, 2).join(" · ")}
                  </span>
                </span>
              </span>

              {/* Active item timer strip (mockup) */}
              {i === index && autoplayAvailable ? (
                <span
                  aria-hidden
                  className="absolute bottom-0 left-0 h-1 bg-accent motion-reduce:hidden"
                  style={progressStyle}
                />
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {/* ---------------- Dots (mobile) ---------------- */}
      {autoplayAvailable ? (
        <div
          role="group"
          aria-label="Choose featured slide"
          className="mt-3 flex items-center justify-center gap-1 lg:hidden"
        >
          {projects.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              aria-label={`Go to slide ${i + 1} of ${n}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => goTo(i)}
              className="flex h-11 w-6 items-center justify-center"
            >
              <span
                aria-hidden
                className={cn(
                  "h-2.5 rounded-full transition-all",
                  i === index ? "w-6 bg-accent" : "w-2.5 bg-border",
                )}
              />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
