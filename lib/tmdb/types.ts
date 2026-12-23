export type MediaType = "movie" | "show";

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

export interface Genre {
  id: number;
  name: string;
}

export interface GenreWithPosters extends Genre {
  posters: string[];
}

/* Raw API shapes. Only the fields the app reads are listed. */

export interface TmdbListItem {
  id: number;
  title?: string;
  name?: string;
  poster_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_count?: number;
  vote_average?: number;
}

export interface TmdbList {
  results: TmdbListItem[];
}

export interface TmdbGenreList {
  genres: Genre[];
}
