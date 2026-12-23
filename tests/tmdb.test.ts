import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/genre-titles/route";
import { createLimiter } from "@/lib/concurrency";
import { tmdb } from "@/lib/tmdb/client";
import {
  interleavePosters,
  orderGenres,
  pickGenrePosters,
  pickTrailer,
  recentReleases,
  toMediaSummary,
} from "@/lib/tmdb/mappers";
import { getFeatured, getGenresWithPosters, getRow, getTrending } from "@/lib/tmdb/queries";

const { cacheLife } = vi.hoisted(() => ({ cacheLife: vi.fn() }));
vi.mock("next/cache", () => ({ cacheLife }));

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("TMDB_ACCESS_TOKEN", "test-token");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  fetchMock.mockReset();
  cacheLife.mockReset();
});

const json = (body: unknown, init?: ResponseInit) => new Response(JSON.stringify(body), init);

describe("tmdb client", () => {
  it("sends the token and query", async () => {
    fetchMock.mockResolvedValueOnce(json({ id: 1 }));
    expect(await tmdb("/movie/1", { page: 2 })).toEqual({ ok: true, data: { id: 1 } });

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("https://api.themoviedb.org/3/movie/1?page=2");
    expect(init?.headers).toMatchObject({ Authorization: "Bearer test-token" });
  });

  it("reports a missing title", async () => {
    fetchMock.mockResolvedValueOnce(json({}, { status: 404 }));
    expect(await tmdb("/movie/0")).toEqual({ ok: false, reason: "not-found" });
  });

  it("retries once when rate limited", async () => {
    const limited = () => json({}, { status: 429, headers: { "retry-after": "0" } });
    fetchMock.mockResolvedValueOnce(limited()).mockResolvedValueOnce(json({ id: 1 }));
    expect(await tmdb("/movie/1")).toMatchObject({ ok: true });

    fetchMock.mockResolvedValueOnce(limited()).mockResolvedValueOnce(limited());
    expect(await tmdb("/movie/1")).toEqual({ ok: false, reason: "rate-limited" });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("returns a failure when the network or server is down", async () => {
    fetchMock.mockRejectedValueOnce(new Error("offline"));
    expect(await tmdb("/movie/1")).toEqual({ ok: false, reason: "unavailable" });
    fetchMock.mockResolvedValueOnce(json({}, { status: 500 }));
    expect(await tmdb("/movie/1")).toEqual({ ok: false, reason: "unavailable" });
  });
});

describe("queries", () => {
  it("caches results for hours but failures only briefly", async () => {
    fetchMock.mockResolvedValueOnce(json({ results: [{ id: 5, name: "Dark" }] }));
    expect(await getTrending("show")).toMatchObject({ ok: true, data: [{ id: 5, title: "Dark", type: "show" }] });
    expect(cacheLife).toHaveBeenLastCalledWith("hours");

    fetchMock.mockRejectedValueOnce(new Error("offline"));
    expect(await getTrending("show")).toMatchObject({ ok: false });
    expect(cacheLife).toHaveBeenLastCalledWith("failure");
  });

  it("keeps a genre whose posters failed, and retries soon", async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("/genre/")) return json({ genres: [{ id: 1, name: "Drama" }, { id: 2, name: "Action" }] });
      if (url.includes("with_genres=1")) return json({}, { status: 500 });
      return json({ results: [{ id: 9, poster_path: "/a.jpg" }, { id: 8, poster_path: null }] });
    });
    expect(await getGenresWithPosters("movie")).toEqual({
      ok: true,
      data: [
        { id: 2, name: "Action", posters: ["/a.jpg"] },
        { id: 1, name: "Drama", posters: [] },
      ],
    });
    expect(cacheLife).toHaveBeenCalledExactlyOnceWith("failure");
  });

  it("uses sample data without a token and makes no requests", async () => {
    vi.stubEnv("TMDB_ACCESS_TOKEN", "");
    expect(await getTrending("movie")).toMatchObject({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("mappers", () => {
  const movie = (id: number, releaseDate: string | null, posterPath: string | null = null) => ({
    ...toMediaSummary("movie", { id }),
    releaseDate,
    posterPath,
  });

  it("fills in missing fields", () => {
    expect(toMediaSummary("movie", { id: 1, title: "A", release_date: "" })).toEqual({
      type: "movie", id: 1, title: "A", posterPath: null, releaseDate: null, voteCount: 0, voteAverage: 0,
    });
  });

  it("puts featured genres first and drops TV Movie", () => {
    const genres = ["Animation", "Horror", "TV Movie", "Action"].map((name, id) => ({ id, name }));
    expect(orderGenres("movie", genres).map(({ name }) => name)).toEqual(["Action", "Horror", "Animation"]);
  });

  it("avoids repeating posters, unless a genre has nothing else", () => {
    expect(pickGenrePosters([["a", "b", "c"], ["a", "d", "e"], ["a"]], 2)).toEqual([["a", "b"], ["d", "e"], ["a"]]);
  });

  it("interleaves posters without gaps or repeats", () => {
    const first = [movie(1, null, "/1"), movie(2, null, null), movie(3, null, "/3")];
    expect(interleavePosters(first, [movie(4, null, "/4"), movie(5, null, "/1")])).toEqual(["/1", "/4", "/3"]);
    expect(interleavePosters([], [])).toEqual([]);
  });

  it("lists released titles, newest first", () => {
    const items = [movie(1, "2026-01-01"), movie(2, "2026-06-01"), movie(3, "2026-03-01"), movie(4, null)];
    expect(recentReleases(items, "2026-04-01", 5).map(({ id }) => id)).toEqual([3, 1]);
  });
});

describe("createLimiter", () => {
  it("never exceeds the limit, and frees slots after failures", async () => {
    const run = createLimiter(2);
    let active = 0;
    let peak = 0;
    const task = (value: number) => async () => {
      peak = Math.max(peak, ++active);
      await new Promise((resolve) => setTimeout(resolve, 2));
      active--;
      if (value === 1) throw new Error("failed");
      return value * 10;
    };
    const results = await Promise.allSettled([0, 1, 2, 3, 4].map((value) => run(task(value))));
    expect(results.map((result) => (result.status === "fulfilled" ? result.value : "failed"))).toEqual([
      0, "failed", 20, 30, 40,
    ]);
    expect(peak).toBe(2);
    await expect(run(task(5))).resolves.toBe(50);
  });
});

describe("browse data", () => {
  const respond = (routes: Record<string, unknown>) =>
    fetchMock.mockImplementation(async (input) => {
      const path = new URL(String(input)).pathname.replace("/3", "");
      return path in routes ? json(routes[path]) : json({}, { status: 500 });
    });

  it("adds details to a row and leaves out any that failed", async () => {
    respond({
      "/trending/tv/week": { results: [{ id: 1, name: "A" }, { id: 2, name: "B" }] },
      "/tv/1": { episode_run_time: [], last_episode_to_air: { runtime: 52 }, number_of_seasons: 3 },
    });
    const row = await getRow("show", "trending", 5);
    expect(row.ok && row.data).toMatchObject([{ id: 1, runtime: 52, seasonCount: 3 }, { id: 2 }]);
    expect(row.ok && row.data[1].runtime).toBeUndefined();
  });

  it("keeps old re-releases and unreleased films out of New Releases", async () => {
    const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
    respond({
      "/movie/now_playing": {
        results: [
          { id: 1, release_date: day(-10) },
          { id: 2, release_date: "2001-05-01" },
          { id: 3, release_date: day(30) },
        ],
      },
    });
    const row = await getRow("movie", "new", 5);
    expect(row.ok && row.data.map(({ id }) => id)).toEqual([1]);
  });

  it("features titles with a backdrop, and finds their trailers", async () => {
    respond({
      "/trending/movie/week": {
        results: [{ id: 1, title: "No image" }, { id: 2, title: "Film", backdrop_path: "/b.jpg" }],
      },
      "/trending/tv/week": { results: [{ id: 3, name: "Series", backdrop_path: "/c.jpg" }] },
      "/movie/2/videos": { results: [{ key: "abc", site: "YouTube", type: "Trailer", official: true }] },
    });
    const featured = await getFeatured();
    expect(featured.ok && featured.data).toMatchObject([
      { id: 3, type: "show", trailerKey: null },
      { id: 2, type: "movie", trailerKey: "abc" },
    ]);
  });

  it("prefers official YouTube trailers", () => {
    const video = { key: "a", site: "YouTube", type: "Trailer", official: false };
    expect(pickTrailer([{ ...video, site: "Vimeo" }, { ...video, type: "Teaser" }])).toBeNull();
    expect(pickTrailer([video, { ...video, key: "b", official: true }])).toBe("b");
    expect(pickTrailer([{ ...video, key: "x?evil=1" }])).toBeNull();
  });
});

describe("GET /api/genre-titles", () => {
  const get = (query: string) => GET(new Request(`http://localhost/api/genre-titles?${query}`));

  it("rejects bad input without calling TMDB", async () => {
    for (const query of ["", "type=film&genre=1&page=1", "type=movie&genre=x&page=1", "type=movie&genre=1&page=501"]) {
      expect((await get(query)).status).toBe(400);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns a page of titles, or 502 when TMDB is down", async () => {
    fetchMock.mockResolvedValueOnce(json({ results: [{ id: 4, title: "D" }], total_pages: 3 }));
    const response = await get("type=movie&genre=18&page=2");
    expect(await response.json()).toMatchObject({ titles: [{ id: 4 }], hasMore: true });

    fetchMock.mockRejectedValueOnce(new Error("offline"));
    expect((await get("type=movie&genre=18&page=2")).status).toBe(502);
  });
});
