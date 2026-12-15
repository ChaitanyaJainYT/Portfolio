import { cn } from "@/lib/utils";

/**
 * Ambient hero backdrop (plan §9.1): slow aurora drift + perspective floor
 * grid + vignette. Purely decorative (`aria-hidden`, `pointer-events-none`).
 */
export function BackgroundFX({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden",
        className,
      )}
    >
      <div className="aurora absolute inset-0" />
      <div className="hero-grid absolute inset-x-0 -bottom-32 h-80 opacity-70" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--bg)_100%)]" />
    </div>
  );
}
