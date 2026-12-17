import Link from "next/link";
import type { ReactNode } from "react";
import { fileHref } from "@/lib/paths";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-accent text-bg font-bold shadow-[0_0_20px_var(--glow)] hover:bg-accent-2 hover:text-white",
  secondary:
    "bg-surface border border-accent/60 text-text hover:border-accent hover:bg-bg-elevated",
  ghost:
    "bg-transparent border border-border text-muted hover:bg-surface hover:text-text",
};

/** sm is desktop-dense only; md/lg keep the 44px touch target (plan §15). */
const SIZES: Record<Size, string> = {
  sm: "min-h-[36px] px-3 py-1.5 text-xs",
  md: "min-h-[44px] px-4 py-2.5 text-sm",
  lg: "min-h-[52px] px-6 py-3 text-base",
};

const BASE =
  "inline-flex items-center justify-center gap-2 rounded " +
  "font-display font-bold uppercase tracking-wider " +
  "transition-all duration-200 active:scale-[0.97] " +
  "disabled:pointer-events-none disabled:opacity-50";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  /** Renders a download attribute (internal paths only). */
  download?: boolean;
  "aria-label"?: string;
}

type ButtonAsButton = CommonProps & {
  href?: undefined;
  external?: undefined;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
};

type ButtonAsLink = CommonProps & {
  href: string;
  external?: boolean;
  type?: undefined;
  onClick?: undefined;
  disabled?: undefined;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", className, children, download } = props;
  const cls = cn(BASE, VARIANTS[variant], SIZES[size], className);

  if (props.href !== undefined) {
    const { href, external, "aria-label": ariaLabel } = props;
    if (external || href.startsWith("http")) {
      return (
        <a
          href={href}
          className={cls}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
          download={download ? "" : undefined}
        >
          {children}
        </a>
      );
    }
    // File downloads are not app routes: render a plain anchor so the
    // router never prefetches them (static export requests `<href>.txt`
    // for RSC payloads, which 404s for real files on GitHub Pages).
    // Plain anchors also bypass next/link's basePath handling, so the
    // href gets the base prefix here instead.
    if (download) {
      return (
        <a href={fileHref(href)} className={cls} aria-label={ariaLabel} download="">
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={cls} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }

  const { type = "button", onClick, disabled, "aria-label": ariaLabel } = props;
  return (
    <button type={type} onClick={onClick} disabled={disabled} aria-label={ariaLabel} className={cls}>
      {children}
    </button>
  );
}
