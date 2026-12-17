"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Play, X, ZoomIn } from "lucide-react";
import type { NormalizedScreenshot } from "@/lib/schemas";
import { withBase } from "@/lib/paths";
import { cn } from "@/lib/utils";
import { CoverArt } from "@/components/art/CoverArt";

/**
 * Media gallery (plan §11.3 / Stitch media theater): 16:9 stage with a
 * `01 //` telemetry label, thumbnail strip (scroll-snap), desktop arrows
 * and a keyboard-accessible lightbox (Esc / arrow keys / focus trap /
 * swipe). A YouTube `video` renders as a click-to-load facade that only
 * embeds `youtube-nocookie.com` after the user asks for it.
 *
 * With no screenshots the stage falls back to the deterministic CoverArt
 * placeholder (D2) — no strip, no lightbox.
 */

type Frame =
  | { kind: "image"; src: string; alt: string; caption?: string }
  | { kind: "video"; id: string; thumb: string; caption: string };

function youtubeId(url: string): string | undefined {
  return url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{6,})/)?.[1];
}

export function MediaStage({
  title,
  category,
  status,
  screenshots,
  video,
}: {
  title: string;
  category?: string;
  status?: string;
  screenshots: NormalizedScreenshot[];
  video?: string;
}) {
  const videoId = video ? youtubeId(video) : undefined;
  const frames: Frame[] = [
    ...screenshots.map((s) => ({
      kind: "image" as const,
      src: withBase(s.src),
      alt: s.alt,
      caption: s.caption,
    })),
    ...(videoId
      ? [
          {
            kind: "video" as const,
            id: videoId,
            thumb: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
            caption: "Video walkthrough",
          },
        ]
      : []),
  ];

  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const current = frames[Math.min(index, frames.length - 1)];
  const hasFrames = frames.length > 0;
  const multi = frames.length > 1;

  const step = useCallback(
    (delta: number) => {
      if (!multi) return;
      setPlaying(false);
      setIndex((i) => (i + delta + frames.length) % frames.length);
    },
    [frames.length, multi],
  );

  const label = (i: number) => `${String(i + 1).padStart(2, "0")} // ${
    (frames[i]?.kind === "image" && frames[i].caption) ||
    (frames[i]?.kind === "video" && frames[i].caption) ||
    title
  }`;

  /* --------------------------------- lightbox -------------------------------- */
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  const closeLightbox = useCallback(() => setLightbox(false), []);
  const openLightbox = useCallback(() => {
    restoreRef.current = document.activeElement as HTMLElement | null;
    setLightbox(true);
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "Tab") {
        // Keep focus inside the dialog (WAI-ARIA dialog pattern).
        const panel = panelRef.current;
        if (!panel) return;
        const nodes = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'a[href],button:not([disabled]),iframe,[tabindex]:not([tabindex="-1"])',
          ),
        );
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        const active = document.activeElement;
        if (!panel.contains(active)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      restoreRef.current?.focus();
    };
  }, [lightbox, closeLightbox, step]);

  /* Swipe on touch (stage + lightbox) */
  const touchX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.changedTouches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
    touchX.current = null;
  };

  /* ---------------------------------- stage ---------------------------------- */
  const stage = (
    <div
      className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-bg-elevated shadow-2xl"
      onTouchStart={hasFrames ? onTouchStart : undefined}
      onTouchEnd={hasFrames ? onTouchEnd : undefined}
    >
      {!hasFrames ? (
        <>
          <CoverArt title={title} variant="shot" category={category} status={status} />
          <span className="telemetry absolute left-3 top-3 rounded bg-bg/80 px-2 py-1 text-accent backdrop-blur">
            01 // {title}
          </span>
        </>
      ) : current.kind === "video" && playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${current.id}?autoplay=1`}
          title={`${title} — video walkthrough`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <>
          {current.kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={current.src}
              alt={current.alt}
              className="h-full w-full object-cover"
              loading={index === 0 ? "eager" : "lazy"}
            />
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.thumb}
                alt={`${title} video walkthrough`}
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <button
                type="button"
                onClick={() => setPlaying(true)}
                aria-label={`Play ${title} video walkthrough`}
                className="absolute inset-0 flex items-center justify-center bg-bg/50 transition-colors hover:bg-bg/30"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-bg shadow-[0_0_24px_var(--glow)]">
                  <Play className="ml-1 h-7 w-7 fill-current" aria-hidden />
                </span>
              </button>
            </>
          )}

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-bg/80 to-transparent p-3">
            <span className="telemetry text-accent">{label(index)}</span>
            {hasFrames ? (
              <button
                type="button"
                onClick={openLightbox}
                aria-label="Enlarge current image"
                className="pointer-events-auto rounded border border-border bg-bg/80 p-1.5 text-muted backdrop-blur transition-colors hover:text-accent"
              >
                <ZoomIn className="h-4 w-4" aria-hidden />
              </button>
            ) : null}
          </div>

          {multi ? (
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-bg/80 to-transparent p-3">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous image"
                className="rounded border border-border bg-bg/80 p-1.5 text-muted backdrop-blur transition-colors hover:text-accent"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
              </button>
              <span className="telemetry text-muted">
                {String(index + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next image"
                className="rounded border border-border bg-bg/80 p-1.5 text-muted backdrop-blur transition-colors hover:text-accent"
              >
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );

  /* --------------------------------- output ---------------------------------- */
  return (
    <div className="flex flex-col gap-2">
      {stage}

      {multi ? (
        <div
          role="group"
          aria-label="Gallery thumbnails"
          className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1"
        >
          {frames.map((f, i) => (
            <button
              key={i}
              type="button"
              aria-current={i === index ? "true" : undefined}
              aria-label={`Show ${label(i)}`}
              onClick={() => {
                setIndex(i);
                setPlaying(false);
              }}
              className={cn(
                "relative aspect-video w-24 shrink-0 snap-start overflow-hidden rounded border transition-all sm:w-32",
                i === index
                  ? "border-accent ring-1 ring-accent/60"
                  : "border-border opacity-70 hover:opacity-100",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={f.kind === "image" ? f.src : f.thumb}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
              {f.kind === "video" ? (
                <span className="absolute inset-0 flex items-center justify-center bg-bg/50">
                  <Play className="h-5 w-5 fill-current text-accent" aria-hidden />
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}

      {lightbox && hasFrames
        ? createPortal(
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label={`${title} gallery`}
              className="fixed inset-0 z-50 flex flex-col bg-bg/95 backdrop-blur"
              onClick={(e) => e.target === e.currentTarget && closeLightbox()}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              <div className="flex items-center justify-between gap-3 p-3">
                <span className="telemetry text-accent">{label(index)}</span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close gallery"
                  className="rounded border border-border bg-surface p-2 text-muted transition-colors hover:text-accent"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-3">
                {current.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={current.src}
                    alt={current.alt}
                    className="max-h-full max-w-full rounded object-contain"
                    loading="lazy"
                  />
                ) : (
                  <iframe
                    className="aspect-video h-auto max-h-full w-full max-w-4xl rounded"
                    src={`https://www.youtube-nocookie.com/embed/${current.id}?autoplay=1`}
                    title={`${title} — video walkthrough`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                )}

                {multi ? (
                  <>
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label="Previous image"
                      className="absolute left-1 top-1/2 -translate-y-1/2 rounded border border-border bg-surface/90 p-2.5 text-muted transition-colors hover:text-accent"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label="Next image"
                      className="absolute right-1 top-1/2 -translate-y-1/2 rounded border border-border bg-surface/90 p-2.5 text-muted transition-colors hover:text-accent"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden />
                    </button>
                  </>
                ) : null}
              </div>

              <p className="telemetry truncate px-3 pb-4 text-center text-muted">
                {current.kind === "image" ? current.alt : current.caption}
              </p>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
