import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mapWithLimit } from "@/lib/concurrency";
import { tmdb } from "@/lib/tmdb/client";
import {
  interleavePosters,
  orderGenres,
  pickGenrePosters,
  recentReleases,
  toMediaSummary,
} from "@/lib/tmdb/mappers";
import { getGenresWithPosters, getTrending } from "@/lib/tmdb/queries";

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

describe("mapWithLimit", () => {
  it("keeps order and never exceeds the limit", async () => {
    let active = 0;
    let peak = 0;
    const result = await mapWithLimit([3, 1, 2, 1], 2, async (value) => {
      peak = Math.max(peak, ++active);
      await new Promise((resolve) => setTimeout(resolve, value));
      active--;
      return value * 10;
    });
    expect(result).toEqual([30, 10, 20, 10]);
    expect(peak).toBe(2);
  });
});
