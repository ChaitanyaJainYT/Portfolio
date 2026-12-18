"use client";

import { Fragment } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "@/components/ui";

/**
 * "Boot" reveal for the hero headline: words resolve in from opacity/y with a
 * total runtime ≤ 1.2s (plan §9.1). Screen readers get the plain string via
 * sr-only; the animated copy is aria-hidden.
 *
 * The DOM structure is identical for the server, normal and reduced-motion
 * clients — only the transition timing differs (framer never serializes
 * `transition` to HTML). Branching on `useReducedMotion()` here instead
 * would change the rendered TEXT (sr-only vs plain) and blow up hydration
 * for every visitor with prefers-reduced-motion set (React #418).
 *
 * NOTE: do NOT animate `filter` here — framer-motion leaves `filter: blur(0px)`
 * on the spans when done, and Chromium's `background-clip: text` fails to paint
 * the parent's gradient through filtered descendants (headline goes invisible).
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
  const reduce = useReducedMotion();
  const words = text.split(" ");
  const stagger = Math.min(0.09, 0.65 / Math.max(words.length, 1));

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, i) => (
          <Fragment key={`${word}-${i}`}>
            {i > 0 ? " " : null}
            <motion.span
              className="inline-block"
              initial={{ opacity: 0, y: "0.35em" }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.45,
                delay: reduce ? 0 : delay + i * stagger,
                ease: EASE_OUT,
              }}
            >
              {word}
            </motion.span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
