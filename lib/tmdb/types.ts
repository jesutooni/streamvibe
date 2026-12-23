export type MediaType = "movie" | "show";

export function isMediaType(value: unknown): value is MediaType {
  return value === "movie" || value === "show";
}

/** A title as shown in rows and grids. */
export interface MediaSummary {
  type: MediaType;
  id: number;
  title: string;
  posterPath: string | null;
  releaseDate: string | null;
  voteCount: number;
  /** TMDB score out of 10. */
  voteAverage: number;
}

/** These need a details request, so not every row has them. */
export interface CardDetails {
  /** Minutes. For shows, the length of one episode. */
  runtime?: number | null;
  seasonCount?: number | null;
}

export type MediaCardItem = MediaSummary & CardDetails;

/** A title with everything the Browse hero needs. */
export interface FeaturedTitle extends MediaSummary {
  overview: string;
  backdropPath: string;
  trailerKey: string | null;
}

export interface Genre {
  id: number;
  name: string;
}

export interface GenreWithPosters extends Genre {
  posters: string[];
}

export interface TitlePage {
  titles: MediaSummary[];
  hasMore: boolean;
}

/* Raw API shapes. Only the fields the app reads are listed. */

export interface TmdbListItem {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_count?: number;
  vote_average?: number;
}

export interface TmdbList {
  results: TmdbListItem[];
  total_pages?: number;
}

export interface TmdbGenreList {
  genres: Genre[];
}

export interface TmdbDetails {
  runtime?: number | null;
  episode_run_time?: number[];
  last_episode_to_air?: { runtime?: number | null } | null;
  number_of_seasons?: number | null;
}

export interface TmdbVideo {
  key: string;
  site: string;
  type: string;
  official?: boolean;
}

export interface TmdbVideoList {
  results: TmdbVideo[];
}
