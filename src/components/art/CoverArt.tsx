/**
 * CoverArt — deterministic placeholder art (plan §5.1–5.5).
 *
 * No external images: every cover is generated inline from (title, variant,
 * category color) so the build stays 100% static and content-only. When a real
 * screenshot lands in /public, components pass `src` and skip this entirely.
 *
 * Layers: diagonal category gradient → grid (~6%) → scanlines → noise →
 * wrapped uppercase title → mono "ARCADE" tag → status-colored top edge.
 * Gradient ids are derived from the same hash (no useId → server-safe).
 */
import { STATUS_COLORS, getCategoryStyle } from "@/lib/categories";

export type CoverVariant = "capsule" | "hero" | "shot" | "avatar";

interface Props {
  title: string;
  variant?: CoverVariant;
  /** Category name from content — drives hue + icon. */
  category?: string;
  /** Project status — paints the top edge (plan §5.1). */
  status?: string;
  /**
   * Skip the painted title text (e.g. MetaBox, where an HTML `h1`
   * overlays the art and the duplicate would collide with it).
   */
  hideTitle?: boolean;
  className?: string;
}

const DIMS: Record<
  CoverVariant,
  { w: number; h: number; chars: number; titleSize: number }
> = {
  /* chars kept at 18 so a full line + x-offset never overruns 460 */
  capsule: { w: 460, h: 215, chars: 18, titleSize: 34 },
  hero: { w: 1920, h: 620, chars: 44, titleSize: 96 },
  shot: { w: 1280, h: 720, chars: 30, titleSize: 64 },
  avatar: { w: 512, h: 512, chars: 0, titleSize: 0 },
};

/** djb2 — deterministic, stable across builds (plan §5.4). */
function hash(input: string): number {
  let h = 5381;
  for (let i = 0; i < input.length; i++) {
    h = ((h << 5) + h + input.charCodeAt(i)) >>> 0;
  }
  return h >>> 0;
}

/** Greedy word wrap; max `maxLines` lines, overflow collapses to "…". */
function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars || !current) {
      current = next;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length === maxLines && current.length > maxChars) {
    lines[lines.length - 1] = current.slice(0, maxChars - 1).trimEnd() + "…";
  }
  return lines.slice(0, maxLines);
}

function initials(title: string): string {
  return title
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function CoverArt({
  title,
  variant = "capsule",
  category,
  status,
  hideTitle = false,
  className,
}: Props) {
  const { w, h, chars, titleSize } = DIMS[variant];
  const { color: hue, Icon } = getCategoryStyle(category);
  const seed = hash(`${title}|${variant}|${category ?? ""}`);
  const angle = 105 + (seed % 6) * 15;
  const shift = seed % 48;
  const gid = `ca-g-${seed.toString(36)}`;
  const gridId = `ca-grid-${seed.toString(36)}`;
  const scanId = `ca-scan-${seed.toString(36)}`;
  const noiseId = `ca-noise-${seed.toString(36)}`;
  const statusColor = status ? STATUS_COLORS[status as keyof typeof STATUS_COLORS] : undefined;
  const lines = variant === "avatar" ? [] : wrap(title, chars, variant === "capsule" ? 2 : 3);
  const label =
    variant === "avatar"
      ? `${title} avatar placeholder`
      : `Placeholder cover art for ${title}`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={label}
      className={className}
      preserveAspectRatio="xMidYMid slice"
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"
          gradientTransform={`rotate(${angle - 105} 0.5 0.5)`}>
          <stop offset="0%" stopColor={hue} />
          <stop offset="45%" stopColor={hue} stopOpacity={0.32} />
          <stop offset="100%" stopColor="#0b0f14" />
        </linearGradient>
        <pattern id={gridId} width={44} height={44} patternUnits="userSpaceOnUse"
          patternTransform={`translate(${shift} ${shift})`}>
          <path d="M44 0H0V44" fill="none" stroke="#ffffff" strokeWidth="1" />
        </pattern>
        <pattern id={scanId} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="1" fill="#000000" />
        </pattern>
        <filter id={noiseId}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        </filter>
      </defs>

      {/* Base gradient */}
      <rect width={w} height={h} fill={`url(#${gid})`} />
      {/* Grid ~6% */}
      <rect width={w} height={h} fill={`url(#${gridId})`} opacity={0.06} />
      {/* Scanlines */}
      <rect width={w} height={h} fill={`url(#${scanId})`} opacity={0.08} />
      {/* Noise */}
      <rect width={w} height={h} filter={`url(#${noiseId})`} opacity={0.05}
        style={{ mixBlendMode: "overlay" }} />

      {/* Suggestive UI shapes for screenshot-like variants */}
      {(variant === "shot" || variant === "hero") && (
        <g opacity={0.14} fill="#ffffff">
          <rect x={w * 0.06} y={h * 0.62} width={w * 0.26} height={h * 0.24} rx={8} />
          <rect x={w * 0.36} y={h * 0.62} width={w * 0.26} height={h * 0.24} rx={8} />
          <rect x={w * 0.66} y={h * 0.62} width={w * 0.26} height={h * 0.24} rx={8} />
        </g>
      )}

      {/* Category icon */}
      {variant !== "avatar" && (
        <g opacity={0.22} transform={`translate(${w - titleSize * 2.1} ${titleSize * 0.9}) scale(${(titleSize * 1.4) / 24})`}>
          <Icon size={24} strokeWidth={1.5} color="#ffffff" />
        </g>
      )}

      {/* Title (uppercase, wrapped, Space Grotesk via .font-display).
          Capsule baseline sits at y=158 so the HTML category chip
          (bottom-left overlay, top edge ≈166 units) never covers it. */}
      {!hideTitle && (
        variant === "avatar" ? (
        <text
          x={w / 2}
          y={h / 2}
          textAnchor="middle"
          dominantBaseline="central"
          className="font-display"
          fontSize={h * 0.34}
          fontWeight={700}
          letterSpacing="0.02em"
          fill="#ffffff"
          opacity={0.92}
        >
          {initials(title)}
        </text>
      ) : (
        <text
          x={titleSize * 0.75}
          y={
            h -
            (variant === "capsule" ? 57 : titleSize * 0.75) -
            (lines.length - 1) * titleSize * 1.12
          }
          className="font-display"
          fontSize={titleSize}
          fontWeight={700}
          letterSpacing="0.02em"
          fill="#ffffff"
          opacity={0.95}
        >
          {lines.map((line, i) => (
            <tspan key={i} x={titleSize * 0.75} dy={i === 0 ? 0 : titleSize * 1.12}>
              {line.toUpperCase()}
            </tspan>
          ))}
        </text>
      ))}

      {/* Mono corner tag */}
      <text
        x={w - 16}
        y={h - 16}
        textAnchor="end"
        className="font-mono"
        fontSize={Math.max(11, titleSize * 0.4)}
        letterSpacing="0.3em"
        fill="#ffffff"
        opacity={0.45}
      >
        ARCADE
      </text>

      {/* Status-colored top edge */}
      {statusColor && <rect width={w} height={Math.max(4, h * 0.02)} fill={statusColor} />}
    </svg>
  );
}
