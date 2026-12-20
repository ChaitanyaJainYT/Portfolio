import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileTabBar from "@/components/layout/MobileTabBar";
/* Dynamic per plan §16 (fuse/palette UI out of first-load JS) — the type
   import is erased at compile time and costs no bytes. */
import CommandPalette, { type PaletteProject } from "@/components/layout/PaletteMount";
/* BackgroundFX per plan §16 — cursor glow/Konami/blips are post-hydration. */
import FxLayer from "@/components/layout/FxLayerMount";
import { getNavLinks, getProfile, getProjects, getSiteConfig } from "@/lib/content";
import { absoluteUrl, BASE_PATH, SITE_URL, withBase } from "@/lib/paths";
import { THEME_COLORS } from "@/lib/theme";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const site = getSiteConfig();
const profile = getProfile();

/* Command-palette props: only the searchable fields cross into the client
   bundle (plan §21 — never the full project JSON). */
const paletteProjects: PaletteProject[] = getProjects().map((p) => ({
  slug: p.slug,
  title: p.title,
  tagline: p.tagline,
  tags: p.tags,
  tech: p.tech,
  categories: p.categories,
}));
const githubUrl =
  profile.socials.find((s) => s.type.toLowerCase() === "github")?.url ??
  (profile.githubUsername ? `https://github.com/${profile.githubUsername}` : undefined);

/** No-flash theme restore — runs before first paint (plan §6.1).
 *  Also mirrors the active theme's --bg into <meta name="theme-color"> so
 *  the mobile browser chrome blends in (plan §17). */
const themeScript = `(function(){try{var t=localStorage.getItem("arcade-theme");if(t==="steam"||t==="cyberpunk"||t==="xbox"){document.documentElement.setAttribute("data-theme",t);var m=document.querySelector('meta[name="theme-color"]');if(m){m.content=${JSON.stringify(THEME_COLORS)}[t]||${JSON.stringify(THEME_COLORS.steam)};}}}catch(e){}})();`;

export const metadata: Metadata = {
  /* SITE_URL is origin-only (paths.ts); the base path must be added here so
     relative canonicals/OG urls resolve to /repo-name/… on a project site
     (plan §4: metadataBase = NEXT_PUBLIC_SITE_URL + base path). */
  metadataBase: new URL(`${BASE_PATH}/`, SITE_URL),
  title: { default: site.seo.defaultTitle, template: site.seo.titleTemplate },
  description: site.seo.defaultDescription,
  applicationName: "Project Arcade",
  /* Every route sets its own canonical; home's default keeps a valid tag
     on the 404 page too. Path-absolute metadata URLs resolve against the
     *origin*, so all URLs here go through absoluteUrl (base path safe). */
  alternates: { canonical: absoluteUrl("/") },
  manifest: absoluteUrl("/manifest.webmanifest"),
  openGraph: {
    type: "website",
    siteName: site.seo.defaultTitle,
    title: site.seo.defaultTitle,
    description: site.seo.defaultDescription,
    url: absoluteUrl("/"),
    locale: "en_US",
    images: [{ url: absoluteUrl("/og/default.png"), width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.seo.defaultTitle,
    description: site.seo.defaultDescription,
    images: [absoluteUrl("/og/default.png")],
  },
  /* Icons are origin-relative (base-path prefixed like manifest.ts) so the
     page never fetches its own icons cross-origin — absoluteUrl here would
     pin them to SITE_URL, which fails (status -1) on any other origin and
     fired two external requests during the Lighthouse gate. */
  icons: {
    icon: [
      { url: withBase("/icons/icon-192.png"), sizes: "192x192", type: "image/png" },
      { url: withBase("/icons/icon-512.png"), sizes: "512x512", type: "image/png" },
    ],
    apple: withBase("/icons/icon-192.png"),
  },
};

/** Static fallback theme color; kept in sync at runtime by themeScript,
 *  applyTheme and FxLayer's rainbow toggle (plan §17). */
export const viewport = {
  themeColor: THEME_COLORS.steam,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme={site.defaultTheme}
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="scanlines min-h-screen bg-bg text-text antialiased">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Navbar
          handle={profile.handle}
          links={getNavLinks()}
          /* Raw path: next/link applies basePath itself (paths.ts rule) */
          resume={profile.resume ?? undefined}
        />
        <main id="main">{children}</main>
        <CommandPalette
          projects={paletteProjects}
          resume={profile.resume ?? undefined}
          github={githubUrl}
          email={profile.email ?? undefined}
        />
        <Footer socials={profile.socials} />
        <MobileTabBar nav={site.nav} />
        <FxLayer handle={profile.handle} email={profile.email ?? undefined} />
      </body>
    </html>
  );
}
