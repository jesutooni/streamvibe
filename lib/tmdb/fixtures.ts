import type { FeaturedTitle, GenreWithPosters, MediaCardItem, MediaType } from "./types";

/*
 * Used when TMDB_ACCESS_TOKEN is missing, and in browser tests. The titles are
 * made up: TMDB data may not be stored for more than six months, so a snapshot
 * of it can't live in the repo. Posters show the fallback tile.
 */
const titles: Record<MediaType, string[]> = {
  movie: [
    "The Long Tide", "Copper Sky", "Nine Quiet Rooms", "Harbour Lights", "The Last Cartographer",
    "Paper Lanterns", "Second Orbit", "A Winter Crossing", "Glasshouse", "The Salt Road",
    "Midnight Ferry", "Kingdom of Moths",
  ],
  show: [
    "Northline", "The Archive", "Signal Hill", "Low Country", "Borrowed Time", "The Understudies",
    "Station Eleven Miles", "Red Clay", "Night Market", "The Fourth Bell", "Undertow", "Field Notes",
  ],
};

const genreNames: Record<MediaType, string[]> = {
  movie: ["Action", "Adventure", "Comedy", "Drama", "Horror", "Mystery", "Romance", "Thriller"],
  show: ["Action & Adventure", "Comedy", "Drama", "Mystery", "Sci-Fi & Fantasy", "Crime"],
};

export function fixtureTitles(type: MediaType): MediaCardItem[] {
  return titles[type].map((title, index) => ({
    type,
    id: index + 1,
    title,
    posterPath: null,
    releaseDate: `2024-${String(12 - index).padStart(2, "0")}-14`,
    voteCount: 420 * (index + 1),
    voteAverage: 9 - index * 0.4,
    runtime: type === "movie" ? 95 + index * 6 : 48,
    seasonCount: type === "show" ? (index % 5) + 1 : null,
  }));
}

export function fixtureGenres(type: MediaType): GenreWithPosters[] {
  return genreNames[type].map((name, index) => ({ id: index + 1, name, posters: [] }));
}

export function fixtureFeatured(): FeaturedTitle[] {
  return [fixtureTitles("movie")[0], fixtureTitles("show")[0], fixtureTitles("movie")[1]].map((title) => ({
    ...title,
    overview: "A made-up title, shown because no TMDB token is set. Add one to see real films and shows.",
    // Not a real file. The hero falls back to its plain background.
    backdropPath: "",
    trailerKey: null,
  }));
}
