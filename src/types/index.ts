/** Content types. Phase 2 replaces these with z.infer<> types from the Zod schemas. */

export type ThemeName = "steam" | "cyberpunk" | "xbox";

export interface Social {
  type: string;
  url: string;
}

export interface ProfileStats {
  yearsExperience?: number | null;
  /** null = compute from skills.json */
  technologies?: number | null;
  /** null = compute at build time */
  contributions?: number | null;
  /** override the computed count of non-hidden projects */
  projectsBuilt?: number | null;
}

export interface Profile {
  _todo?: string;
  name: string;
  handle: string;
  headline: string;
  subheadline?: string;
  nowPlaying?: string;
  location?: string;
  email?: string;
  resume?: string;
  avatar?: string;
  bio?: string[];
  socials?: Social[];
  githubUsername?: string;
  stats?: ProfileStats;
  rank?: string;
  xp?: { current: number; max: number; nextLabel?: string };
  loadout?: { label: string; value: string; note?: string }[];
}

export interface SiteConfig {
  defaultTheme: ThemeName;
  sections: Record<
    "featured" | "library" | "skills" | "timeline" | "stats" | "activity" | "contact",
    boolean
  >;
  sectionTitles: Record<string, string>;
  nav: { store: string; library: string; profile: string; contact: string };
  seo: { defaultTitle: string; titleTemplate: string; defaultDescription: string };
}

export interface NavLink {
  label: string;
  href: string;
  /** matches usePathname() for active state */
  match: string;
}
