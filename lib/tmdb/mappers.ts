import type {
  CardDetails,
  CrewMember,
  Episode,
  FeaturedTitle,
  Genre,
  MediaSummary,
  MediaType,
  Review,
  SearchFilter,
  SeasonSummary,
  TitleDetails,
  TmdbDetails,
  TmdbListItem,
  TmdbPerson,
  TmdbReview,
  TmdbSearchItem,
  TmdbSeason,
  TmdbTitle,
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

const MAX_CAST = 24;
const MAX_REVIEWS = 10;
const MAX_CREW = 2;

function toCrewMember({ id, name, profile_path }: TmdbPerson): CrewMember {
  return { id, name, profilePath: profile_path ?? null, origin: null };
}

/** Review sites accept Markdown and some HTML. The app shows plain text. */
export function toPlainText(content: string) {
  return content
    .replace(/<[^>]*>/g, "")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__)(.+?)\1/g, "$2")
    .replace(/(^|[^\w*_])([*_])(?=\S)(.+?)\2(?![\w*_])/g, "$1$3")
    .replace(/^[ \t]*(?:#+|>)[ \t]*/gm, "")
    .replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function toReview({ id, author, author_details, content, created_at }: TmdbReview): Review {
  return {
    id,
    author: author || "Anonymous",
    date: created_at?.slice(0, 10) || null,
    rating: author_details?.rating ? author_details.rating / 2 : null,
    text: toPlainText(content),
  };
}

/** Season order, with specials last. Seasons with no episodes yet are left out. */
export function toSeasons(seasons: NonNullable<TmdbTitle["seasons"]>): SeasonSummary[] {
  const order = ({ number }: SeasonSummary) => number || Infinity;
  return seasons
    .filter(({ episode_count }) => episode_count > 0)
    .map(({ season_number, episode_count }) => ({ number: season_number, episodeCount: episode_count }))
    .sort((a, b) => (order(a) === order(b) ? 0 : order(a) - order(b)));
}

export function toEpisodes(season: TmdbSeason): Episode[] {
  return (season.episodes ?? []).map((episode) => ({
    id: episode.id,
    number: episode.episode_number,
    title: episode.name || `Episode ${episode.episode_number}`,
    overview: episode.overview ?? "",
    runtime: episode.runtime || null,
    stillPath: episode.still_path ?? null,
  }));
}

export function toTitleDetails(type: MediaType, title: TmdbTitle): TitleDetails {
  const { cast = [], crew = [] } = title.credits ?? title.aggregate_credits ?? {};
  const withJob = (wanted: string) =>
    crew
      .filter(({ job, jobs }) => job === wanted || jobs?.some((entry) => entry.job === wanted))
      .sort((a, b) => (b.total_episode_count ?? 0) - (a.total_episode_count ?? 0))
      .slice(0, MAX_CREW)
      .map(toCrewMember);

  return {
    ...toMediaSummary(type, title),
    overview: title.overview ?? "",
    backdropPath: title.backdrop_path ?? null,
    trailerKey: pickTrailer(title.videos?.results ?? []),
    languages: (title.spoken_languages ?? [])
      .map(({ english_name }) => english_name)
      .filter((name) => name && name !== "No Language"),
    genres: (title.genres ?? []).filter(({ name }) => !HIDDEN_GENRES.has(name)).map(({ id, name }) => ({ id, name })),
    cast: cast.slice(0, MAX_CAST).map(({ id, name, profile_path, character, roles }) => ({
      id,
      name,
      character: character || roles?.[0]?.character || null,
      profilePath: profile_path ?? null,
    })),
    makers: type === "movie" ? withJob("Director") : (title.created_by ?? []).slice(0, MAX_CREW).map(toCrewMember),
    composers: withJob("Original Music Composer"),
    reviews: (title.reviews?.results ?? []).slice(0, MAX_REVIEWS).map(toReview),
    seasons: toSeasons(title.seasons ?? []),
  };
}

/** "Westminster, London, England, UK" becomes "Westminster, UK". */
export function shortOrigin(placeOfBirth: string | null | undefined) {
  const parts = (placeOfBirth ?? "").split(",").map((part) => part.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  return parts.length > 2 ? `${parts[0]}, ${parts.at(-1)}` : parts.join(", ");
}

/** Keeps movies and shows. Combined search returns people as well. */
export function toSearchResults(filter: SearchFilter, items: TmdbSearchItem[]): MediaSummary[] {
  return items.flatMap((item) => {
    if (item.adult || item.softcore) return [];
    if (filter !== "all") return toMediaSummary(filter, item);
    if (item.media_type === "movie") return toMediaSummary("movie", item);
    if (item.media_type === "tv") return toMediaSummary("show", item);
    return [];
  });
}
