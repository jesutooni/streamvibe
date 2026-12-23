import type { MediaSummary, MediaType } from "@/lib/tmdb/types";

export type SavedTitle = Pick<MediaSummary, "type" | "id" | "title" | "posterPath">;

export interface EpisodeRef {
  season: number;
  number: number;
  title: string;
  stillPath: string | null;
}

/** What the player is showing, with enough detail to draw a card later. */
export interface PlayTarget {
  title: SavedTitle;
  backdropPath: string | null;
  /** Null for movies. */
  episode: EpisodeRef | null;
  next: EpisodeRef | null;
}

export interface Progress extends PlayTarget {
  /** Seconds. */
  time: number;
  duration: number;
  completed: boolean;
  /** Milliseconds since 1970. */
  updatedAt: number;
}

/** Leaving sooner than this doesn't count as having started. */
export const MIN_SAVED_SECONDS = 10;
export const COMPLETE_AT = 0.95;

/** Movie and show ids overlap on TMDB, so the type is part of the key. */
export function titleKey({ type, id }: { type: MediaType; id: number }) {
  return `${type}:${id}`;
}

type EpisodeNumber = Pick<EpisodeRef, "season" | "number">;

export function progressKey(title: { type: MediaType; id: number }, episode: EpisodeNumber | null) {
  return episode ? `${titleKey(title)}:${episode.season}:${episode.number}` : titleKey(title);
}

/** Without an episode, a show starts from its first one. */
export function watchPath(title: { type: MediaType; id: number }, episode: EpisodeNumber | null = null) {
  const base = `/watch/${title.type}/${title.id}`;
  return episode ? `${base}/${episode.season}/${episode.number}` : base;
}

export function episodeCode({ season, number }: EpisodeNumber) {
  return season === 0 ? `Special ${number}` : `S${season} E${number}`;
}

export interface ContinueItem {
  title: SavedTitle;
  episode: EpisodeRef | null;
  image: { kind: "still" | "backdrop"; path: string } | null;
  /** 0 to 1. Zero for an episode that hasn't been started. */
  fraction: number;
  secondsLeft: number | null;
}

/** One item per title, latest first. A finished episode moves on to the next one. */
export function continueWatching(progress: Record<string, Progress>): ContinueItem[] {
  const latest = new Map<string, Progress>();
  for (const entry of Object.values(progress)) {
    const key = titleKey(entry.title);
    const current = latest.get(key);
    if (!current || entry.updatedAt > current.updatedAt) latest.set(key, entry);
  }

  return [...latest.values()]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .flatMap((entry) => {
      if (entry.completed && !entry.next) return [];
      const episode = entry.completed ? entry.next : entry.episode;
      const saved = entry.completed ? progress[progressKey(entry.title, episode)] : entry;
      const started = saved && !saved.completed ? saved : null;
      let image: ContinueItem["image"] = null;
      if (episode?.stillPath) image = { kind: "still", path: episode.stillPath };
      else if (entry.backdropPath) image = { kind: "backdrop", path: entry.backdropPath };
      return {
        title: entry.title,
        episode,
        image,
        fraction: started ? started.time / started.duration : 0,
        secondsLeft: started ? started.duration - started.time : null,
      };
    });
}
