import { beforeEach, describe, expect, it } from "vitest";
import { demoFilmFor, demoFilms } from "@/config/demo-films";
import { formatTime } from "@/lib/format";
import { continueWatching, type EpisodeRef, type PlayTarget, watchPath } from "@/lib/playback/progress";
import { shortcutFor } from "@/lib/playback/shortcuts";
import { describeLevels } from "@/lib/playback/use-hls";
import { parseProgress, useAppStore } from "@/stores/app-store";

const episode = (number: number, season = 1): EpisodeRef => ({ season, number, title: `Ep ${number}`, stillPath: null });
const movie: PlayTarget = {
  title: { type: "movie", id: 1, title: "Dune", posterPath: null },
  backdropPath: "/b.jpg",
  episode: null,
  next: null,
};
const show = (number: number, next: EpisodeRef | null): PlayTarget => ({
  title: { type: "show", id: 1, title: "Dark", posterPath: null },
  backdropPath: null,
  episode: episode(number),
  next,
});

beforeEach(() => useAppStore.setState({ progress: {} }));

describe("demo films", () => {
  it("always gives a title the same film, and uses every film", () => {
    expect(demoFilmFor("movie:27205")).toBe(demoFilmFor("movie:27205"));
    const used = new Set(Array.from({ length: 50 }, (_, id) => demoFilmFor(`movie:${id}`)));
    expect(used.size).toBe(demoFilms.length);
  });
});

describe("formatTime", () => {
  it("handles hours, and values a video reports before it loads", () => {
    expect([5, 65, 3723, NaN, Infinity, -1].map(formatTime)).toEqual(["0:05", "1:05", "1:02:03", "0:00", "0:00", "0:00"]);
  });
});

describe("saved progress", () => {
  const { saveProgress, clearProgress } = useAppStore.getState();
  const saved = () => useAppStore.getState().progress;

  it("ignores the first seconds and unknown lengths", () => {
    saveProgress(movie, 9, 100);
    saveProgress(movie, 50, NaN);
    expect(saved()).toEqual({});
  });

  it("completes at 95%", () => {
    saveProgress(movie, 94, 100);
    expect(saved()["movie:1"].completed).toBe(false);
    saveProgress(movie, 95, 100);
    expect(saved()["movie:1"].completed).toBe(true);
    expect(continueWatching(saved())).toEqual([]);
  });

  it("moves a show on to the next episode, one card per show", () => {
    saveProgress(show(1, episode(2)), 40, 100);
    expect(continueWatching(saved())).toMatchObject([{ episode: { number: 1 }, fraction: 0.4, secondsLeft: 60 }]);
    saveProgress(show(1, episode(2)), 100, 100);
    expect(continueWatching(saved())).toMatchObject([{ episode: { number: 2 }, fraction: 0, secondsLeft: null }]);
    clearProgress({ type: "show", id: 1 });
    expect(saved()).toEqual({});
  });

  it("drops damaged entries and rebuilds keys", () => {
    saveProgress(show(3, null), 40, 100);
    saveProgress(movie, 40, 100);
    const good = saved();
    const entry = good["movie:1"];
    expect(
      parseProgress({
        ...good,
        a: { ...entry, time: 500 },
        b: { ...entry, duration: 0 },
        c: { ...entry, episode: episode(1) },
        d: { ...entry, title: null },
        e: 5,
      }),
    ).toEqual(good);
    expect(parseProgress({ wrong: entry })).toEqual({ "movie:1": entry });
    expect(parseProgress([])).toEqual({});
  });

  it("keeps only the latest 200", () => {
    const entries = Object.fromEntries(
      Array.from({ length: 250 }, (_, id) => [
        id,
        { ...movie, title: { ...movie.title, id }, time: 20, duration: 100, completed: false, updatedAt: id },
      ]),
    );
    const kept = parseProgress(entries);
    expect(Object.keys(kept)).toHaveLength(200);
    expect(kept["movie:0"]).toBeUndefined();
  });

  it("builds watch addresses", () => {
    expect(watchPath({ type: "show", id: 7 })).toBe("/watch/show/7");
    expect(watchPath({ type: "show", id: 7 }, episode(2, 0))).toBe("/watch/show/7/0/2");
  });
});

describe("shortcuts", () => {
  const press = (key: string, target: Element, extra = {}) =>
    shortcutFor({ key, ctrlKey: false, metaKey: false, altKey: false, ...extra }, target);
  const make = (html: string) => {
    document.body.innerHTML = html;
    return document.querySelector("[data-t]")!;
  };

  it("leaves typing, menus, browser shortcuts and focused controls alone", () => {
    expect(press("K", make("<div data-t></div>"))).toBe("toggle");
    expect(press("f", make("<div data-t></div>"), { metaKey: true })).toBeNull();
    expect(press("k", make("<input data-t>"))).toBeNull();
    expect(press("k", make("<div role=menu><div data-t></div></div>"))).toBeNull();
    expect(press(" ", make("<button data-t></button>"))).toBeNull();
    expect(press("m", make("<button data-t></button>"))).toBe("mute");
    const slider = make('<input type="range" data-t>');
    expect(press("ArrowRight", slider)).toBeNull();
    expect(press("k", slider)).toBe("toggle");
  });
});

describe("quality levels", () => {
  it("lists the best first and tells equal heights apart", () => {
    const levels = [{ height: 360, bitrate: 5e5 }, { height: 750, bitrate: 1.7e6 }, { height: 750, bitrate: 2.4e6 }];
    expect(describeLevels(levels)).toEqual([
      { index: 2, label: "750p (2.4 Mbps)" },
      { index: 1, label: "750p (1.7 Mbps)" },
      { index: 0, label: "360p" },
    ]);
  });
});
