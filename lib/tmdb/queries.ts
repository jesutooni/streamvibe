import "server-only";
import { cacheLife } from "next/cache";
import { type Result, success } from "@/lib/result";
import { hasTmdbToken, tmdb } from "./client";
import { fixtureDetails, fixtureEpisodes, fixtureFeatured, fixtureGenres, fixtureSearch, fixtureTitles } from "./fixtures";
import {
  interleave,
  interleavePosters,
  orderGenres,
  pickGenrePosters,
  pickTrailer,
  recentReleases,
  shortOrigin,
  toCardDetails,
  toEpisodes,
  toFeaturedTitle,
  toMediaSummary,
  toSearchResults,
  toTitleDetails,
} from "./mappers";
import type {
  CardDetails,
  CrewMember,
  Episode,
  FeaturedTitle,
  Genre,
  GenreWithPosters,
  MediaCardItem,
  MediaSummary,
  MediaType,
  SearchFilter,
  TitleDetails,
  TitlePage,
  TmdbDetails,
  TmdbGenreList,
  TmdbList,
  TmdbSearchList,
  TmdbSeason,
  TmdbTitle,
  TmdbVideoList,
} from "./types";

/*
 * Successful results are kept for hours or days. Failures use the `failure`
 * profile from next.config.ts, so a short outage isn't cached for a day.
 */

const apiType = { movie: "movie", show: "tv" } as const;

/** YYYY-MM-DD, `daysAgo` days before now. */
function isoDate(daysAgo = 0) {
  return new Date(Date.now() - daysAgo * 86_400_000).toISOString().slice(0, 10);
}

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

/** Posters for decoration. A failed request just means fewer of them. */
export async function getWallPosters() {
  const [movies, shows] = await Promise.all([getTrending("movie"), getTrending("show")]);
  return interleavePosters(movies.ok ? movies.data : [], shows.ok ? shows.data : []);
}

/** Titles for the Browse hero, alternating movies and shows. */
export async function getFeatured(count = 4): Promise<Result<FeaturedTitle[]>> {
  "use cache";
  if (!hasTmdbToken()) {
    cacheLife("hours");
    return success(fixtureFeatured());
  }

  const [movies, shows] = await Promise.all([
    tmdb<TmdbList>("/trending/movie/week"),
    tmdb<TmdbList>("/trending/tv/week"),
  ]);
  if (!movies.ok && !shows.ok) {
    cacheLife("failure");
    return movies;
  }

  const candidates = interleave(
    movies.ok ? movies.data.results.map((item) => ({ type: "movie" as const, item })) : [],
    shows.ok ? shows.data.results.map((item) => ({ type: "show" as const, item })) : [],
  )
    .filter(({ item }) => item.backdrop_path)
    .slice(0, count);

  const titles = await Promise.all(
    candidates.map(async ({ type, item }) => {
      const videos = await tmdb<TmdbVideoList>(`/${apiType[type]}/${item.id}/videos`);
      return toFeaturedTitle(type, item, videos.ok ? pickTrailer(videos.data.results) : null);
    }),
  );
  if (movies.ok && shows.ok) cacheLife("hours");
  else cacheLife("failure");
  return success(titles.filter((title) => title !== null));
}

async function getCardDetails(type: MediaType, id: number): Promise<CardDetails> {
  "use cache";
  const response = await tmdb<TmdbDetails>(`/${apiType[type]}/${id}`);
  if (response.ok) cacheLife("days");
  else cacheLife("failure");
  return response.ok ? toCardDetails(type, response.data) : {};
}

export type RowKind = "trending" | "new" | "top";

function rowRequest(type: MediaType, kind: RowKind) {
  if (kind === "trending") return tmdb<TmdbList>(`/trending/${apiType[type]}/week`);
  if (kind === "top") return tmdb<TmdbList>(`/${apiType[type]}/top_rated`);
  if (type === "movie") return tmdb<TmdbList>("/movie/now_playing");
  // `/tv/on_the_air` is mostly decades-old soaps, so look for recent first episodes.
  return tmdb<TmdbList>("/discover/tv", {
    "first_air_date.gte": isoDate(120),
    "first_air_date.lte": isoDate(),
    sort_by: "popularity.desc",
  });
}

/** A Browse row, with length and season count wherever the card shows them. */
export async function getRow(type: MediaType, kind: RowKind, count: number): Promise<Result<MediaCardItem[]>> {
  "use cache";
  if (!hasTmdbToken()) {
    cacheLife("hours");
    return success(fixtureTitles(type));
  }

  const response = await rowRequest(type, kind);
  if (!response.ok) {
    cacheLife("failure");
    return response;
  }
  cacheLife("hours");

  let titles = response.data.results.map((item) => toMediaSummary(type, item));
  // Cinemas re-show old films, which aren't new releases.
  if (kind === "new") titles = titles.filter(({ releaseDate }) => isBetween(releaseDate, isoDate(180), isoDate()));
  titles = titles.slice(0, count);

  if (type === "movie" && kind === "new") return success(titles);
  const details = await Promise.all(titles.map(({ id }) => getCardDetails(type, id)));
  return success(titles.map((title, index) => ({ ...title, ...details[index] })));
}

function isBetween(date: string | null, from: string, to: string) {
  return date !== null && date >= from && date <= to;
}

export async function getGenres(type: MediaType): Promise<Result<Genre[]>> {
  "use cache";
  if (!hasTmdbToken()) {
    cacheLife("days");
    return success(fixtureGenres(type).map(({ id, name }) => ({ id, name })));
  }

  const response = await tmdb<TmdbGenreList>(`/genre/${apiType[type]}/list`);
  if (!response.ok) {
    cacheLife("failure");
    return response;
  }
  cacheLife("days");
  return success(orderGenres(type, response.data.genres));
}

/** `popular` is what people watch now. `all-time` is what most people have rated. */
export type GenreSort = "popular" | "all-time";

const releasedBy = { movie: "primary_release_date.lte", show: "first_air_date.lte" };
const sortParam = { popular: "popularity.desc", "all-time": "vote_count.desc" };

function discover(type: MediaType, genreId: number, sort: GenreSort, page = 1) {
  return tmdb<TmdbList>(`/discover/${apiType[type]}`, {
    with_genres: genreId,
    sort_by: sortParam[sort],
    page,
    // Popular lists are full of titles that aren't out yet.
    [releasedBy[type]]: isoDate(),
  });
}

/** Genres with four posters each, for the category cards. */
export async function getGenresWithPosters(
  type: MediaType,
  sort: GenreSort = "popular",
): Promise<Result<GenreWithPosters[]>> {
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
  const titles = await Promise.all(genres.map((genre) => discover(type, genre.id, sort)));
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

/** TMDB refuses pages above this. */
export const MAX_PAGE = 500;

function nextPage(page: number, totalPages = 1) {
  return page < Math.min(totalPages, MAX_PAGE) ? page + 1 : null;
}

export async function getGenreTitles(
  type: MediaType,
  genreId: number,
  sort: GenreSort,
  page = 1,
): Promise<Result<TitlePage>> {
  "use cache";
  if (!hasTmdbToken()) {
    cacheLife("hours");
    const titles = fixtureTitles(type).map((title) => ({ ...title, id: title.id + (page - 1) * 100 }));
    return success({ titles, nextPage: page < 2 ? page + 1 : null });
  }

  const response = await discover(type, genreId, sort, page);
  if (!response.ok) {
    cacheLife("failure");
    return response;
  }
  cacheLife("hours");
  return success({
    titles: response.data.results.map((item) => toMediaSummary(type, item)),
    nextPage: nextPage(page, response.data.total_pages),
  });
}

export async function getRecentReleases(count = 5): Promise<Result<MediaSummary[]>> {
  "use cache";
  if (!hasTmdbToken()) {
    cacheLife("hours");
    return success(recentReleases(fixtureTitles("movie"), isoDate(), count));
  }

  const response = await tmdb<TmdbList>("/movie/now_playing");
  if (!response.ok) {
    cacheLife("failure");
    return response;
  }
  cacheLife("hours");
  const movies = response.data.results.map((item) => toMediaSummary("movie", item));
  return success(recentReleases(movies, isoDate(), count));
}

async function getOrigin(personId: number): Promise<string | null> {
  "use cache";
  const response = await tmdb<{ place_of_birth?: string | null }>(`/person/${personId}`);
  if (response.ok) cacheLife("weeks");
  else cacheLife("failure");
  return response.ok ? shortOrigin(response.data.place_of_birth) : null;
}

function withOrigins(people: CrewMember[]) {
  return Promise.all(people.map(async (person) => ({ ...person, origin: await getOrigin(person.id) })));
}

const creditsField = { movie: "credits", show: "aggregate_credits" };

/** Everything on a movie or show page. */
export async function getTitle(type: MediaType, id: number): Promise<Result<TitleDetails>> {
  "use cache";
  if (!hasTmdbToken()) {
    cacheLife("days");
    const title = fixtureDetails(type, id);
    return title ? success(title) : { ok: false, reason: "not-found" };
  }

  const response = await tmdb<TmdbTitle>(`/${apiType[type]}/${id}`, {
    append_to_response: `${creditsField[type]},videos,reviews`,
  });
  if (!response.ok) {
    cacheLife("failure");
    return response;
  }
  cacheLife("days");
  if (response.data.adult) return { ok: false, reason: "not-found" };

  const title = toTitleDetails(type, response.data);
  const [makers, composers] = await Promise.all([withOrigins(title.makers), withOrigins(title.composers)]);
  return success({ ...title, makers, composers });
}

export async function getEpisodes(showId: number, season: number): Promise<Result<Episode[]>> {
  "use cache";
  if (!hasTmdbToken()) {
    cacheLife("days");
    return success(fixtureEpisodes(showId, season));
  }

  const response = await tmdb<TmdbSeason>(`/tv/${showId}/season/${season}`);
  if (!response.ok) {
    cacheLife("failure");
    return response;
  }
  cacheLife("days");
  return success(toEpisodes(response.data));
}

const searchPath = { all: "multi", movie: "movie", show: "tv" };
/** Pages to look through when one holds nothing but people. */
const MAX_SEARCH_HOPS = 3;

/** `query` should come from `parseQuery`, so equal searches share a cache entry. */
export async function searchTitles(query: string, filter: SearchFilter, page = 1): Promise<Result<TitlePage>> {
  "use cache";
  if (!hasTmdbToken()) {
    cacheLife("hours");
    return success(fixtureSearch(query, filter, page));
  }

  let current = page;
  for (let hop = 1; ; hop++) {
    const response = await tmdb<TmdbSearchList>(`/search/${searchPath[filter]}`, {
      query,
      page: current,
      include_adult: "false",
    });
    if (!response.ok) {
      cacheLife("failure");
      return response;
    }
    const titles = toSearchResults(filter, response.data.results);
    const next = nextPage(current, response.data.total_pages);
    if (titles.length > 0 || next === null || hop === MAX_SEARCH_HOPS) {
      cacheLife("hours");
      return success({ titles, nextPage: next });
    }
    current = next;
  }
}
