import type {
  CardDetails,
  FeaturedTitle,
  Genre,
  MediaSummary,
  MediaType,
  TmdbDetails,
  TmdbListItem,
  TmdbVideo,
} from "./types";

export function toMediaSummary(type: MediaType, item: TmdbListItem): MediaSummary {
  return {
    type,
    id: item.id,
    title: item.title ?? item.name ?? "Untitled",
    posterPath: item.poster_path ?? null,
    releaseDate: item.release_date || item.first_air_date || null,
    voteCount: item.vote_count ?? 0,
    voteAverage: item.vote_average ?? 0,
  };
}

/** Returns null when there is no backdrop, because the hero is mostly image. */
export function toFeaturedTitle(
  type: MediaType,
  item: TmdbListItem,
  trailerKey: string | null,
): FeaturedTitle | null {
  if (!item.backdrop_path) return null;
  return {
    ...toMediaSummary(type, item),
    overview: item.overview ?? "",
    backdropPath: item.backdrop_path,
    trailerKey,
  };
}

/** TMDB often leaves a show's usual episode length empty, so fall back to its latest episode. */
export function toCardDetails(type: MediaType, details: TmdbDetails): CardDetails {
  if (type === "movie") return { runtime: details.runtime || null };
  return {
    runtime: details.episode_run_time?.[0] || details.last_episode_to_air?.runtime || null,
    seasonCount: details.number_of_seasons || null,
  };
}

/** Prefers an official YouTube trailer. */
export function pickTrailer(videos: TmdbVideo[]): string | null {
  const trailers = videos.filter(
    ({ site, type, key }) => site === "YouTube" && type === "Trailer" && /^[\w-]+$/.test(key),
  );
  return (trailers.find(({ official }) => official) ?? trailers[0])?.key ?? null;
}

// The order used in the design. Anything else follows in TMDB's order.
const FEATURED_GENRES: Record<MediaType, string[]> = {
  movie: ["Action", "Adventure", "Comedy", "Drama", "Horror"],
  show: ["Action & Adventure", "Comedy", "Drama", "Mystery", "Sci-Fi & Fantasy"],
};

// A format, not a genre people browse by.
const HIDDEN_GENRES = new Set(["TV Movie"]);

export function orderGenres(type: MediaType, genres: Genre[]): Genre[] {
  const featured = FEATURED_GENRES[type];
  const rank = ({ name }: Genre) => {
    const index = featured.indexOf(name);
    return index === -1 ? featured.length : index;
  };
  return genres.filter(({ name }) => !HIDDEN_GENRES.has(name)).sort((a, b) => rank(a) - rank(b));
}

/**
 * Picks posters for each genre, avoiding repeats between genres. Popular titles
 * belong to several, so without this most cards would look the same.
 */
export function pickGenrePosters(candidates: string[][], perGenre = 4): string[][] {
  const used = new Set<string>();
  return candidates.map((posters) => {
    const fresh = posters.filter((poster) => !used.has(poster));
    const repeats = posters.filter((poster) => used.has(poster));
    const picked = [...fresh, ...repeats].slice(0, perGenre);
    picked.forEach((poster) => used.add(poster));
    return picked;
  });
}

/** Takes one from each list in turn. Longer lists carry on alone. */
export function interleave<A, B>(first: A[], second: B[]): (A | B)[] {
  const length = Math.max(first.length, second.length);
  return Array.from({ length }, (_, index) => [
    ...first.slice(index, index + 1),
    ...second.slice(index, index + 1),
  ]).flat();
}

/** Alternates between two lists and drops missing or repeated posters. */
export function interleavePosters(first: MediaSummary[], second: MediaSummary[]): string[] {
  return [...new Set(interleave(first, second).flatMap(({ posterPath }) => posterPath ?? []))];
}

/** Newest first, leaving out titles that aren't out yet. `today` is YYYY-MM-DD. */
export function recentReleases(items: MediaSummary[], today: string, count: number) {
  return items
    .filter(({ releaseDate }) => releaseDate !== null && releaseDate <= today)
    .sort((a, b) => b.releaseDate!.localeCompare(a.releaseDate!))
    .slice(0, count);
}
