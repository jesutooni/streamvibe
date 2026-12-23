import { describe, expect, it } from "vitest";
import { isActiveLink } from "@/config/nav";
import { cn } from "@/lib/cn";
import { formatCount, formatPrice, formatReleaseDate, formatRuntime, formatSeasons } from "@/lib/format";
import imageLoader, { tmdbImage } from "@/lib/tmdb/image";

describe("formatters", () => {
  it("formats runtimes", () => {
    expect(formatRuntime(45)).toBe("45min");
    expect(formatRuntime(90)).toBe("1h 30min");
    expect(formatRuntime(120)).toBe("2h");
  });

  it("formats counts, seasons and prices", () => {
    expect(formatCount(950)).toBe("950");
    expect(formatCount(20_345)).toBe("20.3K");
    expect(formatSeasons(1)).toBe("1 Season");
    expect(formatSeasons(4)).toBe("4 Seasons");
    expect(formatPrice(12000)).toBe("₦12,000");
  });

  it("formats release dates and rejects invalid ones", () => {
    expect(formatReleaseDate("2023-04-14")).toBe("14 April 2023");
    expect(formatReleaseDate("")).toBeNull();
  });
});

describe("imageLoader", () => {
  it("picks the smallest TMDB size that covers the width", () => {
    const src = tmdbImage("poster", "/abc.jpg");
    expect(imageLoader({ src, width: 300 })).toBe("https://image.tmdb.org/t/p/w342/abc.jpg");
  });

  it("caps at the largest size for that kind", () => {
    const src = tmdbImage("backdrop", "/abc.jpg");
    expect(imageLoader({ src, width: 3840 })).toBe("https://image.tmdb.org/t/p/w1280/abc.jpg");
  });

  it("leaves local images alone", () => {
    expect(imageLoader({ src: "/brand/logo.svg", width: 100 })).toBe("/brand/logo.svg");
  });
});

describe("isActiveLink", () => {
  it("matches Home exactly and detail pages under Movies & Shows", () => {
    expect(isActiveLink("/", "/")).toBe(true);
    expect(isActiveLink("/", "/browse")).toBe(false);
    expect(isActiveLink("/browse", "/movie/12")).toBe(true);
    expect(isActiveLink("/browse", "/browser")).toBe(false);
  });
});

describe("cn", () => {
  it("keeps a custom font size next to a text colour", () => {
    expect(cn("text-body text-grey-60")).toBe("text-body text-grey-60");
    expect(cn("text-body", "text-card")).toBe("text-card");
  });
});
