import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { fileHref } from "@/lib/paths";
import { cn } from "@/lib/utils";
import { Tooltip } from "./Tooltip";

type Variant = "outline" | "ghost" | "primary";
type Size = "sm" | "md";

const VARIANTS: Record<Variant, string> = {
  outline:
    "border border-border bg-bg-elevated text-muted hover:border-accent/60 hover:text-text",
  ghost: "text-muted hover:bg-surface hover:text-text",
  primary:
    "bg-accent text-bg shadow-[0_0_20px_var(--glow)] hover:bg-accent-2 hover:text-white",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
};

const BASE =
  "inline-flex shrink-0 items-center justify-center rounded transition-all duration-200 " +
  "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

interface CommonProps {
  /** The icon glyph. */
  icon: ReactNode;
  /** Required accessible name (icon-only buttons have no visible text). */
  label: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  /** Wrap the button in a Tooltip showing `label`. */
  tooltip?: boolean;
  /** Extra content rendered after the icon (e.g. a hint or count). */
  children?: ReactNode;
  /** Focus target (React 19 ref-as-prop). */
  ref?: React.Ref<HTMLButtonElement | HTMLAnchorElement>;
}

type AsButton = CommonProps & {
  href?: undefined;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">;

type AsLink = CommonProps & {
  href: string;
  external?: boolean;
  download?: boolean;
};

export type IconButtonProps = AsButton | AsLink;

/** Square icon button, 44×44 at the default size (plan §15 touch targets). */
export function IconButton(props: IconButtonProps) {
  const { icon, label, variant = "ghost", size = "md", className, tooltip, children, ref } = props;
  const cls = cn(BASE, VARIANTS[variant], SIZES[size], className);

  const inner = (
    <>
      {icon}
      {children}
    </>
  );
  const wrap = (node: ReactNode) =>
    tooltip ? <Tooltip label={label}>{node}</Tooltip> : node;

  if (props.href !== undefined) {
    const { href, external, download } = props;
    const isExternal = external || href.startsWith("http");
    return wrap(
      isExternal ? (
        <a
          href={href}
          ref={ref as React.Ref<HTMLAnchorElement>}
          className={cls}
          aria-label={label}
          target="_blank"
          rel="noopener noreferrer"
          download={download ? "" : undefined}
        >
          {inner}
        </a>
      ) : download ? (
        // Plain anchor for file downloads: the router would prefetch
        // `<href>.txt` (static-export RSC convention) and would not apply
        // basePath — fileHref() covers the prefix here instead.
        <a
          href={fileHref(href)}
          ref={ref as React.Ref<HTMLAnchorElement>}
          className={cls}
          aria-label={label}
          download=""
        >
          {inner}
        </a>
      ) : (
        <Link
          href={href}
          ref={ref as React.Ref<HTMLAnchorElement>}
          className={cls}
          aria-label={label}
        >
          {inner}
        </Link>
      ),
    );
  }

  const {
    type = "button",
    icon: _i,
    label: _l,
    variant: _v,
    size: _s,
    className: _c,
    tooltip: _t,
    children: _ch,
    ref: _r,
    href: _h,
    external: _e,
    download: _d,
    ...rest
  } = props as AsButton & { href?: string; external?: boolean; download?: boolean };
  void [_i, _l, _v, _s, _c, _t, _ch, _r, _h, _e, _d];

  return wrap(
    <button
      type={type}
      ref={ref as React.Ref<HTMLButtonElement>}
      aria-label={label}
      className={cls}
      {...rest}
    >
      {inner}
    </button>,
  );
}
