import type { Genre, MediaSummary, MediaType, TmdbListItem } from "./types";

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

/** Alternates between lists and drops missing or repeated posters. */
export function interleavePosters(...lists: MediaSummary[][]): string[] {
  const longest = Math.max(0, ...lists.map((list) => list.length));
  const posters = Array.from({ length: longest }, (_, index) =>
    lists.map((list) => list[index]?.posterPath),
  ).flat();
  return [...new Set(posters.filter((poster): poster is string => Boolean(poster)))];
}

/** Newest first, leaving out titles that aren't out yet. `today` is YYYY-MM-DD. */
export function recentReleases(items: MediaSummary[], today: string, count: number) {
  return items
    .filter(({ releaseDate }) => releaseDate !== null && releaseDate <= today)
    .sort((a, b) => b.releaseDate!.localeCompare(a.releaseDate!))
    .slice(0, count);
}
