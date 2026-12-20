import { getProfile } from "@/lib/content";
import { absoluteUrl } from "@/lib/paths";

/**
 * schema.org `Person` (plan §17): name, jobTitle, sameAs socials —
 * rendered as JSON-LD on home and about, the two pages that describe the
 * person. Project pages carry BreadcrumbList + CreativeWork instead.
 */
export function personJsonLd() {
  const profile = getProfile();
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    alternateName: profile.handle,
    ...(profile.rank ? { jobTitle: profile.rank } : {}),
    description: profile.headline,
    url: absoluteUrl("/"),
    sameAs: profile.socials.map((s) => s.url),
  };
}
