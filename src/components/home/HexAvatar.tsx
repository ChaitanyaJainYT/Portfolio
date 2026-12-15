import { getProfile, getProfileAvatar } from "@/lib/content";
import { withBase } from "@/lib/paths";
import { CoverArt } from "@/components/art/CoverArt";
import { cn } from "@/lib/utils";

/**
 * Futuristic hexagon avatar frame (plan §9.1): rotating conic neon border
 * (`.hex-spin`) around a hex-clipped image. Falls back to the deterministic
 * avatar placeholder when /public has no real file (plan §5).
 *
 * Server-only (reads the content bundle) — render from server components.
 */
export function HexAvatar({
  size = 96,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const profile = getProfile();
  const avatar = getProfileAvatar();

  return (
    <span
      className={cn("relative block shrink-0 hex-clip bg-border", className)}
      style={{ width: size, height: size }}
    >
      {/* Rotating neon arc (clipped by the parent hex) */}
      <span aria-hidden className="hex-spin absolute -inset-[30%]" />
      {/* Static hex plate on top */}
      <span className="hex-clip absolute inset-[2.5px] block overflow-hidden bg-bg-elevated">
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={withBase(avatar)}
            alt={`${profile.name} avatar`}
            width={size}
            height={size}
            className="h-full w-full object-cover"
          />
        ) : (
          <CoverArt title={profile.name} variant="avatar" />
        )}
      </span>
    </span>
  );
}
