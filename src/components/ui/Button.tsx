import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-accent text-bg font-bold shadow-[0_0_20px_var(--glow)] hover:bg-accent-2 hover:text-white",
  secondary:
    "bg-surface border border-accent/60 text-text hover:border-accent hover:bg-bg-elevated",
  ghost:
    "bg-transparent border border-border text-muted hover:bg-surface hover:text-text",
};

const BASE =
  "inline-flex items-center justify-center gap-2 rounded px-4 py-2.5 " +
  "font-display text-sm font-bold uppercase tracking-wider " +
  "min-h-[44px] transition-all duration-200 active:scale-[0.97] " +
  "disabled:pointer-events-none disabled:opacity-50";

interface CommonProps {
  variant?: Variant;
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
  const { variant = "primary", className, children, download } = props;
  const cls = cn(BASE, VARIANTS[variant], className);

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
    return (
      <Link href={href} className={cls} aria-label={ariaLabel} download={download ? "" : undefined}>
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
