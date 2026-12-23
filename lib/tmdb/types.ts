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
  /** Null on the last page. */
  nextPage: number | null;
}

export interface CastMember {
  id: number;
  name: string;
  character: string | null;
  profilePath: string | null;
}

export interface CrewMember {
  id: number;
  name: string;
  profilePath: string | null;
  /** Birthplace, such as "Nairobi, Kenya". */
  origin: string | null;
}

export interface Review {
  id: string;
  author: string;
  /** YYYY-MM-DD */
  date: string | null;
  /** 0 to 5. Reviewers can leave it out. */
  rating: number | null;
  text: string;
}

export interface SeasonSummary {
  /** 0 is TMDB's number for specials. */
  number: number;
  episodeCount: number;
}

export interface Episode {
  id: number;
  number: number;
  title: string;
  overview: string;
  runtime: number | null;
  stillPath: string | null;
}

/** Everything on a detail page. */
export interface TitleDetails extends MediaSummary {
  overview: string;
  backdropPath: string | null;
  trailerKey: string | null;
  languages: string[];
  genres: Genre[];
  cast: CastMember[];
  /** Directors of a movie, creators of a show. */
  makers: CrewMember[];
  composers: CrewMember[];
  reviews: Review[];
  /** Empty for movies. */
  seasons: SeasonSummary[];
}

export const searchFilters = ["all", "movie", "show"] as const;
export type SearchFilter = (typeof searchFilters)[number];

export function isSearchFilter(value: unknown): value is SearchFilter {
  return searchFilters.includes(value as SearchFilter);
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

/** Combined search also returns people. */
export interface TmdbSearchItem extends TmdbListItem {
  media_type?: string;
  adult?: boolean;
  softcore?: boolean;
}

export interface TmdbSearchList {
  results: TmdbSearchItem[];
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

export interface TmdbPerson {
  id: number;
  name: string;
  profile_path?: string | null;
}

export interface TmdbCredits {
  /** Movies have `character`. A show's combined credits have `roles`. */
  cast?: (TmdbPerson & { character?: string; roles?: { character?: string }[] })[];
  /** Movies have `job`. A show's combined credits have `jobs`. */
  crew?: (TmdbPerson & { job?: string; jobs?: { job: string }[]; total_episode_count?: number })[];
}

export interface TmdbReview {
  id: string;
  author: string;
  author_details?: { rating?: number | null };
  content: string;
  created_at?: string;
}

export interface TmdbTitle extends TmdbListItem {
  adult?: boolean;
  spoken_languages?: { english_name: string }[];
  genres?: Genre[];
  created_by?: TmdbPerson[];
  seasons?: { season_number: number; episode_count: number }[];
  credits?: TmdbCredits;
  aggregate_credits?: TmdbCredits;
  videos?: TmdbVideoList;
  reviews?: { results: TmdbReview[] };
}

export interface TmdbSeason {
  episodes?: {
    id: number;
    episode_number: number;
    name?: string;
    overview?: string;
    runtime?: number | null;
    still_path?: string | null;
  }[];
}
