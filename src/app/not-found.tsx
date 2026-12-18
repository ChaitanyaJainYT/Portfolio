import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import { Button } from "@/components/ui";

/**
 * Custom 404 (plan §13: "tiny playable-ish element — blinking INSERT
 * COIN"). Static-export friendly: no client hooks, so it hydrates cleanly
 * at any pathname (D16). The blink is a CSS animation, which the global
 * reduced-motion rule collapses — no structural preference branch (D18).
 */
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[62svh] max-w-[1440px] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="telemetry text-danger">ERROR 404 — PLAYER NOT FOUND</p>

      <div className="flex items-center gap-3">
        <Gamepad2 className="h-10 w-10 text-accent" aria-hidden />
        <h1 className="font-display text-5xl font-bold uppercase tracking-wider text-text sm:text-7xl">
          404
        </h1>
      </div>

      <p className="insert-coin telemetry text-accent">INSERT COIN</p>

      <p className="max-w-md text-sm leading-relaxed text-muted">
        This level hasn&apos;t been built — the screen you&apos;re looking for doesn&apos;t exist.
        Pick a door that does.
      </p>

      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Button href="/">Back to Store</Button>
        <Button href="/projects/" variant="secondary">
          Browse Library
        </Button>
      </div>

      <Link
        href="/"
        className="telemetry mt-2 text-muted underline-offset-4 hover:text-accent hover:underline"
      >
        or hit browser-back to retry the level
      </Link>
    </div>
  );
}
