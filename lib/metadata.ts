import type { Metadata } from "next";
import { site } from "@/config/site";
import imageLoader, { tmdbImage } from "@/lib/tmdb/image";

/** A page's `openGraph` replaces the layout's, so pages that set one start from this. */
export const openGraphBase = { siteName: site.name, locale: "en", type: "website" } satisfies Metadata["openGraph"];

/** Share image for a page about a title. Falls back to `app/opengraph-image.tsx`, which such pages don't inherit. */
export function backdropImages(path: string | null | undefined) {
  if (!path) return [{ url: "/opengraph-image", width: 1200, height: 630, alt: site.name }];
  return [{ url: imageLoader({ src: tmdbImage("backdrop", path), width: 1280 }), width: 1280, height: 720 }];
}
