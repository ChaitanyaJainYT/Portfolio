"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "./IconButton";

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal dialog: focus trap, Esc closes, scroll lock, focus
 * restored to the trigger (WAI-ARIA dialog pattern, plan §15).
 * Renders in a portal; only mounts client-side (static-export safe).
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
  /** Width class; default is a centered 32rem panel. */
  panelClassName,
  /**
   * Element to focus when the dialog opens instead of the first focusable
   * node in the panel (the command palette focuses its search input).
   */
  initialFocus,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  panelClassName?: string;
  initialFocus?: { current: HTMLElement | null };
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;

    const panel = panelRef.current;
    const first = panel?.querySelector<HTMLElement>(FOCUSABLE);
    (initialFocus?.current ?? first ?? panel)?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const nodes = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (nodes.length === 0) return;
      const firstNode = nodes[0];
      const lastNode = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === firstNode) {
        e.preventDefault();
        lastNode.focus();
      } else if (!e.shiftKey && document.activeElement === lastNode) {
        e.preventDefault();
        firstNode.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      restoreRef.current?.focus();
    };
  }, [open, onClose, initialFocus]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className={cn("fixed inset-0 z-50 flex items-end justify-center sm:items-center", className)}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Backdrop */}
      <div aria-hidden className="absolute inset-0 bg-bg/80 backdrop-blur-sm" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cn(
          "bevel relative z-10 max-h-[85svh] w-full overflow-y-auto rounded-t-lg border border-border",
          "bg-bg-elevated p-4 shadow-2xl sm:max-w-[32rem] sm:rounded-lg",
          panelClassName,
        )}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold uppercase tracking-wider text-text">{title}</h2>
            {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
          </div>
          <IconButton icon={<X className="h-4 w-4" />} label="Close dialog" size="sm" onClick={onClose} />
        </div>
        <div className="text-sm text-text">{children}</div>
        {/* Sticky so the primary action stays reachable in tall (sheet)
 content; -1rem cancels the panel's bottom padding so no
            content slips through under the bar. */}
        {footer ? (
          <div className="sticky bottom-[-1rem] -mx-4 -mb-4 mt-4 flex justify-end gap-2 border-t border-border bg-bg-elevated px-4 pb-4 pt-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
