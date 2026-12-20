import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/paths";

/* output: 'export' requires route handlers to declare static rendering. */
export const dynamic = "force-static";

/** robots.txt (plan §17): index everything, skip dev tooling, ping sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: "/dev/",
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
