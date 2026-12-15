/**
 * Category registry (plan §5.4): known category names get an icon + color;
 * unknown ones get a generic style. Category *names* are free strings from
 * content — only this styling lookup lives in code.
 */
import {
  Cloud,
  Database,
  Gamepad2,
  Globe,
  LayoutGrid,
  Smartphone,
  Sparkles,
  Wrench,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export interface CategoryStyle {
  /** Art hue used by <CoverArt> gradients (theme-independent). */
  color: string;
  Icon: LucideIcon;
}

const REGISTRY: Record<string, CategoryStyle> = {
  ai: { color: "#a78bfa", Icon: Sparkles },
  automation: { color: "#f0a500", Icon: Workflow },
  web: { color: "#66c0f4", Icon: Globe },
  cloud: { color: "#38bdf8", Icon: Cloud },
  tools: { color: "#a4d007", Icon: Wrench },
  mobile: { color: "#ff6b6b", Icon: Smartphone },
  data: { color: "#2dd4bf", Icon: Database },
  game: { color: "#f5c518", Icon: Gamepad2 },
};

const GENERIC: CategoryStyle = { color: "#94a3b8", Icon: LayoutGrid };

export function getCategoryStyle(name?: string): CategoryStyle {
  if (!name) return GENERIC;
  return REGISTRY[name.trim().toLowerCase()] ?? GENERIC;
}

/** Status → edge/accent color for covers and badges. */
export const STATUS_COLORS = {
  Released: "#a4d007",
  "In Development": "#66c0f4",
  "Early Access": "#f0a500",
  Prototype: "#94a3b8",
  Archived: "#64748b",
} as const;
