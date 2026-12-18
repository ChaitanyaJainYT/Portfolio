import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileTabBar from "@/components/layout/MobileTabBar";
import CommandPalette, { type PaletteProject } from "@/components/layout/CommandPalette";
import FxLayer from "@/components/layout/FxLayer";
import { getNavLinks, getProfile, getProjects, getSiteConfig } from "@/lib/content";
import { BASE_PATH, SITE_URL } from "@/lib/paths";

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

/** No-flash theme restore — runs before first paint (plan §6.1). */
const themeScript = `(function(){try{var t=localStorage.getItem("arcade-theme");if(t==="steam"||t==="cyberpunk"||t==="xbox"){document.documentElement.setAttribute("data-theme",t);}}catch(e){}})();`;

export const metadata: Metadata = {
  /* SITE_URL is origin-only (paths.ts); the base path must be added here so
     relative canonicals/OG urls resolve to /repo-name/… on a project site
     (plan §4: metadataBase = NEXT_PUBLIC_SITE_URL + base path). */
  metadataBase: new URL(`${BASE_PATH}/`, SITE_URL),
  title: { default: site.seo.defaultTitle, template: site.seo.titleTemplate },
  description: site.seo.defaultDescription,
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
