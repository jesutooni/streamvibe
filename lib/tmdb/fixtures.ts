import type { Episode, FeaturedTitle, GenreWithPosters, MediaCardItem, MediaType, SearchFilter, TitleDetails, TitlePage } from "./types";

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

const people = [
  "Ada Marlow", "Tunde Bright", "Mei Castell", "Jonas Field", "Priya Lund", "Owen Sable",
  "Clara Voss", "Idris Penn", "Lena Quill", "Marco Hale", "Nia Thorne", "Felix Arden",
];

function fixturePerson(index: number, origin: string | null) {
  return { id: index + 1, name: people[index], profilePath: null, origin };
}

const longReview =
  "The first hour takes its time, and that patience pays off. Every scene adds something small that matters later, and the score never tells you how to feel. " +
  "By the end I had stopped guessing where it was going.\n\nIt won't suit everyone, but I would happily watch it again.";

export function fixtureDetails(type: MediaType, id: number): TitleDetails | null {
  const title = fixtureTitles(type).find((item) => item.id === id);
  if (!title) return null;
  return {
    ...title,
    overview: "A made-up title, shown because no TMDB token is set. Add one to see real films and shows.",
    backdropPath: null,
    trailerKey: null,
    languages: ["English", "Spanish", "Swahili"],
    genres: fixtureGenres(type).slice(0, 2).map(({ id: genreId, name }) => ({ id: genreId, name })),
    cast: people.map((name, index) => ({ id: index + 1, name, character: `Character ${index + 1}`, profilePath: null })),
    makers: [fixturePerson(0, "Nairobi, Kenya")],
    composers: [fixturePerson(1, null)],
    reviews: ["Sam Okoro", "Rita Lane", "Kofi Dale"].map((author, index) => ({
      id: `sample-${index + 1}`,
      author,
      date: `2024-0${index + 1}-12`,
      rating: index === 2 ? null : 4.5 - index,
      text: index === 0 ? longReview : "Warm, funny and shorter than I expected.",
    })),
    seasons:
      type === "show"
        ? [
            { number: 1, episodeCount: 4 },
            { number: 2, episodeCount: 3 },
            { number: 0, episodeCount: 1 },
          ]
        : [],
  };
}

export function fixtureEpisodes(showId: number, season: number): Episode[] {
  const count = fixtureDetails("show", showId)?.seasons.find(({ number }) => number === season)?.episodeCount ?? 0;
  return Array.from({ length: count }, (_, index) => ({
    id: season * 100 + index + 1,
    number: index + 1,
    title: `Sample Episode ${index + 1}`,
    overview: "A made-up episode. Add a TMDB token to see real ones.",
    runtime: 48 + index,
    stillPath: null,
  }));
}

const SEARCH_PAGE_SIZE = 5;

export function fixtureSearch(query: string, filter: SearchFilter, page: number): TitlePage {
  const pool = filter === "all" ? [...fixtureTitles("movie"), ...fixtureTitles("show")] : fixtureTitles(filter);
  const matches = pool.filter(({ title }) => title.toLowerCase().includes(query.toLowerCase()));
  const end = page * SEARCH_PAGE_SIZE;
  return { titles: matches.slice(end - SEARCH_PAGE_SIZE, end), nextPage: end < matches.length ? page + 1 : null };
}
