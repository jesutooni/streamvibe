import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site-url";
import { popularTitleParams } from "@/lib/detail-page";
import { allGenreParams } from "@/lib/genre-page";

/** Pages worth finding, with this week's popular titles. Watch and Search are left out, as they aren't indexed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [genres, movies, shows] = await Promise.all([
    allGenreParams(),
    popularTitleParams("movie"),
    popularTitleParams("show"),
  ]);
  return [
    "/",
    "/browse",
    "/support",
    "/subscriptions",
    ...genres.map(({ type, genre }) => `/browse/${type}/${genre}`),
    ...movies.map(({ id }) => `/movie/${id}`),
    ...shows.map(({ id }) => `/show/${id}`),
  ].map((path) => ({ url: `${siteUrl}${path}` }));
}
