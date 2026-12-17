import Link from "next/link";
import { Badge, StatusPill } from "@/components/ui";

/**
 * Breadcrumb `Library › Category › Project` (plan §11.10) plus the status
 * / build badges that the mockup shows on the right of the tactical nav.
 * The matching `BreadcrumbList` JSON-LD lives in the page.
 */
export function Breadcrumb({
  title,
  category,
  status,
  version,
}: {
  title: string;
  category?: string;
  status: string;
  version?: string;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-2"
    >
      <ol className="telemetry flex flex-wrap items-center gap-2 text-muted">
        <li>
          <Link href="/projects/" className="transition-colors hover:text-accent">
            Library
          </Link>
        </li>
        {category ? (
          <>
            <li aria-hidden className="text-border">
              ›
            </li>
            <li>
              <Link
                href={`/projects/?cat=${encodeURIComponent(category)}`}
                className="transition-colors hover:text-accent"
              >
                {category}
              </Link>
            </li>
          </>
        ) : null}
        <li aria-hidden className="text-border">
          ›
        </li>
        <li aria-current="page" className="font-semibold text-text">
          {title}
        </li>
      </ol>

      <span className="flex items-center gap-2">
        <StatusPill status={status} />
        {version ? <Badge tone="accent">{version}</Badge> : null}
      </span>
    </nav>
  );
}
