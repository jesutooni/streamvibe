import "server-only";
import { cacheLife } from "next/cache";
import { mapWithLimit } from "@/lib/concurrency";
import { type Result, success } from "@/lib/result";
import { hasTmdbToken, tmdb } from "./client";
import { fixtureGenres, fixtureTitles } from "./fixtures";
import { orderGenres, pickGenrePosters, recentReleases, toMediaSummary } from "./mappers";
import type { GenreWithPosters, MediaSummary, MediaType, TmdbGenreList, TmdbList } from "./types";

/*
 * Successful results are kept for hours or days. Failures use the `failure`
 * profile from next.config.ts, so a short outage isn't cached for a day.
 */

const CONCURRENCY = 6;
const apiType = { movie: "movie", show: "tv" } as const;

export async function getTrending(type: MediaType): Promise<Result<MediaSummary[]>> {
  "use cache";
  if (!hasTmdbToken()) {
    cacheLife("hours");
    return success(fixtureTitles(type));
  }

  const response = await tmdb<TmdbList>(`/trending/${apiType[type]}/week`);
  if (!response.ok) {
    cacheLife("failure");
    return response;
  }
  cacheLife("hours");
  return success(response.data.results.map((item) => toMediaSummary(type, item)));
}

/** Genres with four posters each, for the category cards. */
export async function getGenresWithPosters(type: MediaType): Promise<Result<GenreWithPosters[]>> {
  "use cache";
  if (!hasTmdbToken()) {
    cacheLife("days");
    return success(fixtureGenres(type));
  }

  const response = await tmdb<TmdbGenreList>(`/genre/${apiType[type]}/list`);
  if (!response.ok) {
    cacheLife("failure");
    return response;
  }

  const genres = orderGenres(type, response.data.genres);
  const titles = await mapWithLimit(genres, CONCURRENCY, (genre) =>
    tmdb<TmdbList>(`/discover/${apiType[type]}`, {
      with_genres: genre.id,
      sort_by: "popularity.desc",
    }),
  );
  // A genre that failed still gets a card, with fallback tiles, until the retry.
  if (titles.every((result) => result.ok)) cacheLife("days");
  else cacheLife("failure");

  const posters = pickGenrePosters(
    titles.map((result) =>
      result.ok ? result.data.results.flatMap((item) => item.poster_path ?? []) : [],
    ),
  );
  return success(genres.map((genre, index) => ({ ...genre, posters: posters[index] })));
}

export async function getRecentReleases(count = 5): Promise<Result<MediaSummary[]>> {
  "use cache";
  const today = new Date().toISOString().slice(0, 10);
  if (!hasTmdbToken()) {
    cacheLife("hours");
    return success(recentReleases(fixtureTitles("movie"), today, count));
  }

  const response = await tmdb<TmdbList>("/movie/now_playing");
  if (!response.ok) {
    cacheLife("failure");
    return response;
  }
  cacheLife("hours");
  const movies = response.data.results.map((item) => toMediaSummary("movie", item));
  return success(recentReleases(movies, today, count));
}
