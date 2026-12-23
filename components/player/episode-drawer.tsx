"use client";

import { ChevronDown, ListVideo, X } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { useId, useState } from "react";
import { PosterImage } from "@/components/media/poster-image";
import { WatchedBar } from "@/components/media/watched-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state-message";
import { cn } from "@/lib/cn";
import { formatRuntime } from "@/lib/format";
import { type EpisodeRef, progressKey, watchPath } from "@/lib/playback/progress";
import type { Episode, SeasonSummary } from "@/lib/tmdb/types";
import { useSeasonEpisodes } from "@/lib/use-season-episodes";
import { PlayerButton } from "./player-button";

export interface EpisodeList {
  showId: number;
  seasons: SeasonSummary[];
  /** Episodes of the season being watched. */
  episodes: Episode[];
}

interface EpisodeDrawerProps extends EpisodeList {
  current: EpisodeRef;
  /** Must be inside the fullscreen element, or the drawer can't be seen there. */
  container: HTMLElement | null;
  onOpenChange: (open: boolean) => void;
}

export function EpisodeDrawer({ showId, seasons, episodes, current, container, onOpenChange }: EpisodeDrawerProps) {
  const selectId = useId();
  const [open, setOpenState] = useState(false);
  const [season, setSeason] = useState(current.season);
  const { loaded, request, retry } = useSeasonEpisodes(showId, { season: current.season, episodes });
  const state = loaded[season];
  const show = { type: "show", id: showId } as const;

  function setOpen(next: boolean) {
    setOpenState(next);
    onOpenChange(next);
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <PlayerButton label="Episodes">
          <ListVideo strokeWidth={1.75} aria-hidden />
        </PlayerButton>
      </Dialog.Trigger>
      <Dialog.Portal container={container}>
        <Dialog.Overlay className="animate-overlay fixed inset-0 z-40 bg-black/60" />
        <Dialog.Content
          aria-describedby={undefined}
          className="animate-overlay fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col border-l border-black-15 bg-black-10"
        >
          <div className="flex items-center justify-between gap-4 p-5 pb-3">
            <Dialog.Title className="text-card font-semibold">Episodes</Dialog.Title>
            <Dialog.Close asChild>
              <PlayerButton label="Close">
                <X aria-hidden />
              </PlayerButton>
            </Dialog.Close>
          </div>
          <div className="relative mx-5 mb-4">
            <label htmlFor={selectId} className="sr-only">
              Season
            </label>
            <select
              id={selectId}
              value={season}
              onChange={(event) => {
                const next = Number(event.target.value);
                setSeason(next);
                request(next);
              }}
              className="h-11 w-full appearance-none rounded-control border border-black-15 bg-black-06 pr-10 pl-3 text-base"
            >
              {seasons.map(({ number }) => (
                <option key={number} value={number}>
                  {number === 0 ? "Specials" : `Season ${number}`}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-3 right-3 size-5 text-grey-75" aria-hidden />
          </div>
          <div className="flex-1 overflow-y-auto px-3 pb-5" aria-busy={state === "loading"}>
            {state === "loading" && (
              <div className="space-y-3 px-2">
                <p role="status" className="sr-only">
                  Loading episodes
                </p>
                {[1, 2, 3, 4].map((row) => (
                  <Skeleton key={row} className="h-20" />
                ))}
              </div>
            )}
            {state === "error" && (
              <ErrorState description="We couldn't load these episodes." onRetry={() => retry(season)} />
            )}
            {Array.isArray(state) && state.length === 0 && <EmptyState title="No episodes listed yet" />}
            {Array.isArray(state) && (
              <ol className="space-y-1">
                {state.map((episode) => {
                  const active = season === current.season && episode.number === current.number;
                  const ref = { season, number: episode.number };
                  return (
                    <li key={episode.id}>
                      <Link
                        href={watchPath(show, ref)}
                        prefetch={false}
                        aria-current={active ? "true" : undefined}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-control p-2 transition-colors focus-visible:-outline-offset-2 hoverable:hover:bg-black-15",
                          active && "bg-black-15",
                        )}
                      >
                        <div className="relative w-[116px] shrink-0">
                          <PosterImage
                            kind="still"
                            path={episode.stillPath}
                            alt=""
                            sizes="116px"
                            className="aspect-video rounded-control"
                          />
                          <WatchedBar progressKey={progressKey(show, ref)} />
                        </div>
                        <div className="min-w-0">
                          <p className="line-clamp-2 text-sm font-medium">
                            {episode.number}. {episode.title}
                          </p>
                          <p className="mt-0.5 text-xs text-grey-60">
                            {active ? "Playing now" : episode.runtime && formatRuntime(episode.runtime)}
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
