import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/episodes/route";
import { LocalRating } from "@/components/detail/local-rating";
import { Reviews } from "@/components/detail/reviews";
import { Seasons } from "@/components/detail/seasons";
import { excerpt, formatRating } from "@/lib/format";
import { parseInteger } from "@/lib/params";
import { shortOrigin, toPlainText, toReview, toSeasons, toTitleDetails } from "@/lib/tmdb/mappers";
import { getTitle } from "@/lib/tmdb/queries";
import { parseReviews, useAppStore } from "@/stores/app-store";

vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

const fetchMock = vi.fn<typeof fetch>();
const json = (body: unknown, init?: ResponseInit) => new Response(JSON.stringify(body), init);

beforeEach(() => {
  vi.spyOn(globalThis, "fetch").mockImplementation(fetchMock);
  vi.stubEnv("TMDB_ACCESS_TOKEN", "test-token");
  vi.spyOn(console, "error").mockImplementation(() => {});
  localStorage.clear();
  useAppStore.setState({ reviews: [] });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe("helpers", () => {
  it("cuts text at a word and leaves short text alone", () => {
    expect(excerpt("short", 10)).toBeNull();
    expect(excerpt("one two, three", 9)).toBe("one two…");
    expect(excerpt("abcdefghijkl", 5)).toBe("abcde…");
  });

  it("formats ratings and parses URL numbers strictly", () => {
    expect([4, 4.25, 3.96].map(formatRating)).toEqual(["4", "4.3", "4"]);
    for (const bad of [null, "", "-1", "1.5", "1e3", "99", " 1"]) expect(parseInteger(bad, { max: 10 })).toBeNull();
    expect(parseInteger("0", { min: 0, max: 10 })).toBe(0);
  });
});

describe("detail mappers", () => {
  it("turns Markdown and HTML reviews into plain text", () => {
    expect(toPlainText("**Bold** and _soft_ <b>tag</b>\r\n\r\n\r\n# Title\n[link](https://x.y) 5 * 3 * 2 snake_case_name")).toBe(
      "Bold and soft tag\n\nTitle\nlink 5 * 3 * 2 snake_case_name",
    );
  });

  it("halves review ratings and allows none", () => {
    const base = { id: "a", author: "Sam", content: "Good", created_at: "2024-05-01T10:00:00Z" };
    expect(toReview({ ...base, author_details: { rating: 9 } })).toMatchObject({ rating: 4.5, date: "2024-05-01" });
    expect(toReview({ ...base, author_details: { rating: null } }).rating).toBeNull();
  });

  it("puts specials last and drops empty seasons", () => {
    const seasons = [0, 2, 1, 3].map((season_number) => ({ season_number, episode_count: season_number === 3 ? 0 : 5 }));
    expect(toSeasons(seasons).map(({ number }) => number)).toEqual([1, 2, 0]);
  });

  it("finds makers and composers for both types", () => {
    const movie = toTitleDetails("movie", {
      id: 1,
      credits: {
        crew: [
          { id: 1, name: "D", job: "Director" },
          { id: 2, name: "C", job: "Original Music Composer" },
          { id: 3, name: "X", job: "Digital Compositor" },
        ],
      },
    });
    expect([movie.makers, movie.composers].map((list) => list.map(({ name }) => name))).toEqual([["D"], ["C"]]);

    const show = toTitleDetails("show", {
      id: 1,
      created_by: [{ id: 4, name: "Creator" }],
      aggregate_credits: {
        cast: [{ id: 5, name: "Actor", roles: [{ character: "Hero" }] }],
        crew: [
          { id: 6, name: "Guest", jobs: [{ job: "Original Music Composer" }], total_episode_count: 1 },
          { id: 7, name: "Main", jobs: [{ job: "Original Music Composer" }], total_episode_count: 20 },
        ],
      },
    });
    expect(show.makers[0].name).toBe("Creator");
    expect(show.composers.map(({ name }) => name)).toEqual(["Main", "Guest"]);
    expect(show.cast[0].character).toBe("Hero");
  });

  it("copes with a title that has almost no data", () => {
    expect(toTitleDetails("show", { id: 9 })).toMatchObject({ title: "Untitled", cast: [], makers: [], seasons: [], reviews: [] });
  });

  it("shortens birthplaces", () => {
    expect(shortOrigin("Westminster, London, England, UK")).toBe("Westminster, UK");
    expect(shortOrigin("Nairobi, Kenya")).toBe("Nairobi, Kenya");
    expect(shortOrigin(null)).toBeNull();
  });
});

describe("getTitle", () => {
  it("adds origins, and still works when a person request fails", async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("/person/1")) return json({ place_of_birth: "Lagos, Nigeria" });
      if (url.includes("/person/")) return new Response("", { status: 500 });
      return json({
        id: 5,
        title: "Film",
        credits: { crew: [{ id: 1, name: "D", job: "Director" }, { id: 2, name: "C", job: "Original Music Composer" }] },
      });
    });
    const result = await getTitle("movie", 5);
    expect(result).toMatchObject({ ok: true, data: { makers: [{ origin: "Lagos, Nigeria" }], composers: [{ origin: null }] } });
  });

  it("treats missing and adult titles as not found", async () => {
    fetchMock.mockResolvedValueOnce(new Response("", { status: 404 }));
    expect(await getTitle("movie", 5)).toEqual({ ok: false, reason: "not-found" });
    fetchMock.mockResolvedValueOnce(json({ id: 5, adult: true }));
    expect(await getTitle("movie", 5)).toEqual({ ok: false, reason: "not-found" });
  });
});

describe("/api/episodes", () => {
  const get = (query: string) => GET(new Request(`http://localhost/api/episodes?${query}`));

  it("validates input and reports failures", async () => {
    for (const query of ["", "show=1", "show=x&season=1", "show=1&season=-1", "show=1/../2&season=1"]) {
      expect((await get(query)).status, query).toBe(400);
    }
    expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockResolvedValueOnce(new Response("", { status: 404 }));
    expect((await get("show=1&season=9")).status).toBe(404);
    fetchMock.mockResolvedValueOnce(new Response("", { status: 500 }));
    expect((await get("show=1&season=0")).status).toBe(502);
  });
});

describe("Seasons", () => {
  const seasons = [{ number: 1, episodeCount: 1 }, { number: 0, episodeCount: 1 }];
  const episode = { id: 1, number: 1, title: "Pilot", overview: "", runtime: 50, stillPath: null };

  it("loads a season once, on first opening, and can retry", async () => {
    const user = userEvent.setup();
    render(<Seasons showId={7} seasons={seasons} firstEpisodes={[episode]} />);
    expect(screen.getByRole("link", { name: "Play episode 1: Pilot" })).toHaveAttribute("href", "/watch/show/7/1/1");

    fetchMock.mockResolvedValueOnce(new Response("", { status: 502 }));
    const specials = screen.getByRole("button", { name: /Specials/ });
    await user.click(specials);
    fetchMock.mockResolvedValueOnce(json([{ ...episode, title: "Behind the scenes" }]));
    await user.click(await screen.findByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("link", { name: /Behind the scenes/ })).toHaveAttribute("href", "/watch/show/7/0/1");

    await user.click(specials);
    await user.click(specials);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe("reviews", () => {
  const title = { type: "movie", id: 1, title: "Dune" } as const;

  it("validates, saves, averages and deletes a local review", async () => {
    const user = userEvent.setup();
    render(
      <>
        <LocalRating title={title} />
        <Reviews title={title} reviews={[{ id: "t", author: "Sam", date: "2024-05-01", rating: 4.5, text: "Good" }]} />
      </>,
    );
    expect(screen.getByText("Not rated yet")).toBeInTheDocument();

    const add = screen.getByRole("button", { name: "Add Your Review" });
    await user.click(add);
    const dialog = within(screen.getByRole("dialog"));
    await user.click(dialog.getByRole("button", { name: "Save Review" }));
    expect(dialog.getByLabelText("Name")).toHaveFocus();
    expect(dialog.getByText("Choose a star rating.")).toBeInTheDocument();

    await user.type(dialog.getByLabelText("Name"), "Alex");
    await user.click(dialog.getByRole("radio", { name: "3 stars" }));
    await user.type(dialog.getByLabelText("Review"), "<b>Loud</b>");
    await user.click(dialog.getByRole("button", { name: "Save Review" }));

    const cards = screen.getAllByRole("article");
    expect(cards[0]).toHaveTextContent(/Alex.*Your review.*<b>Loud<\/b>/);
    expect(cards[1]).toHaveTextContent("Sam");
    expect(screen.queryByText("Not rated yet")).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Delete your review" }));
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(add).toHaveFocus();
  });

  it("drops damaged saved reviews", () => {
    const good = { id: "1", title: "movie:1", name: "A", rating: 5, text: "Yes", date: "2026-01-02" };
    const bad = [{ ...good, rating: 9 }, { ...good, title: "song:1" }, { ...good, date: "soon" }, { ...good, text: 4 }, null];
    expect(parseReviews([good, ...bad])).toEqual([good]);
    expect(parseReviews({})).toEqual([]);
  });
});
