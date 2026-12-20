import { Fragment } from "react";

/**
 * "Boot" reveal for the hero headline: words resolve in from opacity/y with a
 * total runtime ≤ 1.2s (plan §9.1). Screen readers get the plain string via
 * sr-only; the animated copy is aria-hidden.
 *
 * Phase 9: this is a pure CSS animation (`.boot-word` in globals.css) instead
 * of framer-motion. Framer serializes `initial={{opacity: 0}}` into the SSR
 * HTML, so the headline stayed invisible until hydration — on throttled mobile
 * Lighthouse counted that against LCP (the largest text is the LCP element).
 * CSS runs at first paint, before any JS ships; reduced motion is handled by
 * the global animation-duration/delay collapse, so the DOM stays byte-identical
 * for every preference (no `useReducedMotion` branching, React #418 safe).
 *
 * NOTE: do NOT animate `filter` here — Chromium's `background-clip: text`
 * fails to paint the parent's gradient through filtered descendants
 * (headline goes invisible).
 */
export function BootReveal({
  text,
  className,
  delay = 0.1,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const words = text.split(" ");
  const stagger = Math.min(0.09, 0.65 / Math.max(words.length, 1));

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, i) => (
          <Fragment key={`${word}-${i}`}>
            {i > 0 ? " " : null}
            <span
              className="boot-word inline-block"
              style={{ animationDelay: `${delay + i * stagger}s` }}
            >
              {word}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
