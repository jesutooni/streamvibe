"use client";

import { useState } from "react";
import type { Episode } from "@/lib/tmdb/types";

export type SeasonState = Episode[] | "loading" | "error";

/** Loads each season once, when it is first asked for. */
export function useSeasonEpisodes(showId: number, first: { season: number; episodes: Episode[] | null }) {
  const [loaded, setLoaded] = useState<Record<number, SeasonState>>({ [first.season]: first.episodes ?? "error" });

  async function load(season: number) {
    setLoaded((current) => ({ ...current, [season]: "loading" }));
    let result: SeasonState = "error";
    try {
      const response = await fetch(`/api/episodes?show=${showId}&season=${season}`);
      if (response.ok) result = (await response.json()) as Episode[];
    } catch {
      // Reported as an error to the caller.
    }
    setLoaded((current) => ({ ...current, [season]: result }));
  }

  return {
    loaded,
    retry: (season: number) => void load(season),
    request(season: number) {
      if (loaded[season] === undefined) void load(season);
    },
  };
}
