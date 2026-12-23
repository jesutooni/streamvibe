import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/search/route";
import { SearchDialog } from "@/components/layout/search-dialog";
import { parseQuery } from "@/lib/params";
import { searchTitles } from "@/lib/tmdb/queries";

vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));
vi.mock("next/form", () => ({ default: (props: object) => <form {...props} /> }));

const fetchMock = vi.fn<typeof fetch>();
const json = (body: unknown) => new Response(JSON.stringify(body));
const movie = { id: 1, media_type: "movie", title: "Dune", release_date: "2021-09-15" };
const person = { id: 2, media_type: "person", name: "Dune Someone" };

beforeEach(() => {
  vi.spyOn(globalThis, "fetch").mockImplementation(fetchMock);
  vi.stubEnv("TMDB_ACCESS_TOKEN", "test-token");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe("parseQuery", () => {
  it("tidies spaces and limits the length", () => {
    expect(parseQuery("  star \n  wars ")).toBe("star wars");
    expect([parseQuery(null), parseQuery("   ")]).toEqual(["", ""]);
    expect(parseQuery("a".repeat(500))).toHaveLength(100);
  });
});

describe("searchTitles", () => {
  it("drops people and adult titles, and keeps movie and show ids apart", async () => {
    fetchMock.mockResolvedValueOnce(
      json({
        results: [movie, person, { ...movie, media_type: "tv", name: "Dune show" }, { ...movie, id: 3, adult: true }],
        total_pages: 1,
      }),
    );
    const result = await searchTitles("dune", "all");
    expect(result).toMatchObject({ ok: true, data: { titles: [{ type: "movie", id: 1 }, { type: "show", id: 1 }], nextPage: null } });
  });

  it("skips pages that hold only people, but not forever", async () => {
    fetchMock.mockResolvedValueOnce(json({ results: [person], total_pages: 9 }));
    fetchMock.mockResolvedValueOnce(json({ results: [movie], total_pages: 9 }));
    expect(await searchTitles("tom", "all")).toMatchObject({ data: { titles: [{ id: 1 }], nextPage: 3 } });

    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => json({ results: [person], total_pages: 9 }));
    expect(await searchTitles("tom", "all")).toMatchObject({ data: { titles: [], nextPage: 4 } });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});

describe("/api/search", () => {
  const get = (query: string) => GET(new Request(`http://localhost/api/search?${query}`));

  it("validates input, encodes the query, and reports failures", async () => {
    for (const query of ["", "q=%20", "q=a&type=person", "q=a&page=0", "q=a&page=501"]) {
      expect((await get(query)).status, query).toBe(400);
    }
    expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockResolvedValueOnce(json({ results: [] }));
    expect((await get("q=a%26page%3D9")).status).toBe(200);
    expect(new URL(String(fetchMock.mock.calls[0][0])).searchParams.get("query")).toBe("a&page=9");
    fetchMock.mockResolvedValueOnce(new Response("", { status: 500 }));
    expect((await get("q=a")).status).toBe(502);
  });
});

describe("SearchDialog", () => {
  it("sends one request after typing stops, and recovers from a failure", async () => {
    const user = userEvent.setup();
    render(
      <SearchDialog>
        <button>Open</button>
      </SearchDialog>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    const input = screen.getByRole("searchbox");
    expect(input).toHaveFocus();

    fetchMock.mockResolvedValueOnce(json({ titles: [{ type: "movie", id: 1, title: "Dune", posterPath: null, releaseDate: "2021-09-15" }], nextPage: null }));
    await user.type(input, "dune");
    expect(await screen.findByRole("link", { name: /^Dune ?Movie · 2021$/ })).toHaveAttribute("href", "/movie/1");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    fetchMock.mockResolvedValueOnce(new Response("", { status: 502 }));
    await user.type(input, "x");
    expect(await screen.findAllByText(/Search isn't working/)).not.toHaveLength(0);

    fetchMock.mockResolvedValueOnce(json({ titles: [], nextPage: null }));
    await user.type(input, "y");
    expect(await screen.findAllByText('No movies or shows match "dunexy".')).not.toHaveLength(0);
  });
});
