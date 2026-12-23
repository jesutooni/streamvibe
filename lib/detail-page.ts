import "server-only";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MAX_ID, parseInteger } from "@/lib/params";
import imageLoader, { tmdbImage } from "@/lib/tmdb/image";
import { getTitle, getTrending } from "@/lib/tmdb/queries";
import type { MediaType } from "@/lib/tmdb/types";

const PREBUILT = 10;

/** Loads the title in the URL. Anything TMDB doesn't know is a 404. */
export async function resolveTitle(type: MediaType, rawId: string) {
  const id = parseInteger(rawId, { max: MAX_ID });
  // `007` would be a second address for the same title.
  if (id === null || String(id) !== rawId) notFound();
  const title = await getTitle(type, id);
  if (!title.ok && title.reason === "not-found") notFound();
  return title;
}

/** This week's most popular titles are built ahead of time. The rest on first visit. */
export async function popularTitleParams(type: MediaType) {
  const trending = await getTrending(type);
  const ids = trending.ok ? trending.data.slice(0, PREBUILT).map(({ id }) => ({ id: String(id) })) : [];
  // Next.js needs at least one. Inception and Stranger Things, in case TMDB was down during the build.
  return ids.length > 0 ? ids : [{ id: type === "movie" ? "27205" : "66732" }];
}

export async function titleMetadata(type: MediaType, rawId: string): Promise<Metadata> {
  const result = await resolveTitle(type, rawId);
  if (!result.ok) return { title: type === "movie" ? "Movie" : "Show" };
  const { title, overview, releaseDate, backdropPath } = result.data;
  const description = overview || undefined;
  return {
    title: releaseDate ? `${title} (${releaseDate.slice(0, 4)})` : title,
    description,
    openGraph: {
      title,
      description,
      type: type === "movie" ? "video.movie" : "video.tv_show",
      images: backdropPath
        ? [{ url: imageLoader({ src: tmdbImage("backdrop", backdropPath), width: 1280 }), width: 1280, height: 720 }]
        : undefined,
    },
  };
}
