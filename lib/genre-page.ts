import "server-only";
import { notFound } from "next/navigation";
import type { Result } from "@/lib/result";
import { getGenres } from "@/lib/tmdb/queries";
import { type Genre, isMediaType, type MediaType } from "@/lib/tmdb/types";

export interface GenreParams {
  type: string;
  genre: string;
}

export const typeLabel: Record<MediaType, string> = { movie: "Movies", show: "Shows" };

/** Checks the URL against TMDB's genre list. Unknown types and genres are a 404. */
export async function resolveGenre({ type, genre }: GenreParams): Promise<Result<{ type: MediaType; genre: Genre }>> {
  if (!isMediaType(type)) notFound();
  const genres = await getGenres(type);
  if (!genres.ok) return genres;
  const match = genres.data.find(({ id }) => String(id) === genre);
  if (!match) notFound();
  return { ok: true, data: { type, genre: match } };
}

/** Every genre of both types, for generateStaticParams. */
export async function allGenreParams(): Promise<GenreParams[]> {
  const [movies, shows] = await Promise.all([getGenres("movie"), getGenres("show")]);
  const params = [
    ...(movies.ok ? movies.data.map(({ id }) => ({ type: "movie", genre: String(id) })) : []),
    ...(shows.ok ? shows.data.map(({ id }) => ({ type: "show", genre: String(id) })) : []),
  ];
  // Next.js needs at least one. TMDB's Drama id, in case it was down during the build.
  return params.length > 0 ? params : [{ type: "movie", genre: "18" }];
}
