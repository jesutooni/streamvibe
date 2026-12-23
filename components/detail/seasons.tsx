"use client";

import { ArrowDown, CirclePlay, Clock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PosterImage } from "@/components/media/poster-image";
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state-message";
import { cn } from "@/lib/cn";
import { formatRuntime } from "@/lib/format";
import type { Episode, SeasonSummary } from "@/lib/tmdb/types";
import { Panel, tagStyle } from "./panel";

const twoDigits = (value: number) => String(value).padStart(2, "0");
const seasonName = (number: number) => (number === 0 ? "Specials" : `Season ${twoDigits(number)}`);

function EpisodeRow({ episode, href }: { episode: Episode; href: string }) {
  const { number, title, overview, runtime, stillPath } = episode;
  return (
    <li className="group/episode relative flex flex-col gap-4 rounded-control bg-black-08 p-5 md:flex-row md:items-center md:gap-5 md:rounded-none md:border-t md:border-black-15 md:bg-transparent md:px-0 md:py-[30px] 2xl:py-10">
      <div className="flex items-center gap-5 md:contents">
        <span
          aria-hidden
          className="shrink-0 text-card font-semibold text-grey-60 max-md:order-1 md:w-7 2xl:w-10 2xl:text-[30px]"
        >
          {twoDigits(number)}
        </span>
        <div className="relative w-[182px] shrink md:w-[172px] md:shrink-0">
          <PosterImage
            kind="still"
            path={stillPath}
            alt=""
            sizes="182px"
            className="aspect-[172/118] border border-black-15"
          />
          <span
            aria-hidden
            className="absolute top-1/2 left-1/2 flex size-11 -translate-1/2 items-center justify-center rounded-full bg-black-08/60 transition-colors hoverable:group-hover/episode:bg-red-45"
          >
            <CirclePlay className="size-7" strokeWidth={1.25} />
          </span>
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-col-reverse items-start gap-2.5 md:flex-row md:justify-between md:gap-4">
          <h4 className="text-small-heading font-semibold">
            {/* Covers the whole row. */}
            <Link href={href} prefetch={false} className="after:absolute after:inset-0 after:rounded-control">
              <span className="sr-only">Play episode {number}:</span> {title}
            </Link>
          </h4>
          {runtime && (
            <span className={cn(tagStyle, "shrink-0 px-2 text-grey-60")}>
              <Clock className="size-[18px]" strokeWidth={1.5} aria-hidden />
              {formatRuntime(runtime)}
            </span>
          )}
        </div>
        {overview && <p className="mt-2.5 line-clamp-3 text-body text-grey-60 max-md:hidden">{overview}</p>}
      </div>
    </li>
  );
}

function EpisodeSkeleton() {
  return (
    <div className="space-y-4 pb-5 md:space-y-[30px] md:pb-[30px]">
      {[1, 2, 3].map((row) => (
        <div key={row} className="flex items-center gap-5">
          <Skeleton className="h-[118px] w-[172px] shrink-0" />
          <div className="flex-1 space-y-3 max-md:hidden">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

type SeasonState = Episode[] | "loading" | "error";

interface SeasonsProps {
  showId: number;
  /** At least one. The first is open on arrival. */
  seasons: SeasonSummary[];
  /** Null if they couldn't be loaded with the page. */
  firstEpisodes: Episode[] | null;
}

export function Seasons({ showId, seasons, firstEpisodes }: SeasonsProps) {
  const [loaded, setLoaded] = useState<Record<string, SeasonState>>({
    [seasons[0].number]: firstEpisodes ?? "error",
  });

  async function load(season: string) {
    setLoaded((current) => ({ ...current, [season]: "loading" }));
    let result: SeasonState = "error";
    try {
      const response = await fetch(`/api/episodes?show=${showId}&season=${season}`);
      if (response.ok) result = (await response.json()) as Episode[];
    } catch {
      // Shown as an error below.
    }
    setLoaded((current) => ({ ...current, [season]: result }));
  }

  return (
    <Panel aria-labelledby="seasons-title" className="p-5 xl:p-[30px] 2xl:p-10">
      <h2 id="seasons-title" className="text-small-heading font-semibold">
        Seasons and Episodes
      </h2>
      <Accordion
        type="single"
        collapsible
        defaultValue={String(seasons[0].number)}
        onValueChange={(season) => {
          if (season && loaded[season] === undefined) void load(season);
        }}
        className="mt-5 space-y-4 xl:mt-[30px] 2xl:space-y-5"
      >
        {seasons.map(({ number, episodeCount }) => {
          const state = loaded[number];
          return (
            <AccordionItem
              key={number}
              value={String(number)}
              className="rounded-panel border border-black-15 bg-black-06 px-4 md:px-6 xl:px-10 2xl:px-[50px]"
            >
              <AccordionHeader>
                <AccordionTrigger className="group/season flex h-[74px] w-full items-center gap-2 text-left xl:h-[82px] xl:data-[state=open]:h-[110px] 2xl:h-[98px] 2xl:data-[state=open]:h-[130px]">
                  <span className="text-small-heading font-semibold">{seasonName(number)}</span>
                  <span className="text-label text-grey-60">
                    {episodeCount} {episodeCount === 1 ? "Episode" : "Episodes"}
                  </span>
                  <span className="ml-auto flex size-11 shrink-0 items-center justify-center rounded-full border border-black-15 bg-black-08 2xl:size-14">
                    <ArrowDown
                      className="size-5 text-grey-75 transition-transform group-data-[state=open]/season:rotate-180 2xl:size-6"
                      strokeWidth={1.5}
                      aria-hidden
                    />
                  </span>
                </AccordionTrigger>
              </AccordionHeader>
              <AccordionContent>
                <div aria-busy={state === "loading"}>
                  {state === "loading" && (
                    <>
                      <p className="sr-only" role="status">
                        Loading episodes
                      </p>
                      <EpisodeSkeleton />
                    </>
                  )}
                  {state === "error" && (
                    <div className="pb-5">
                      <ErrorState description="We couldn't load these episodes." onRetry={() => void load(String(number))} />
                    </div>
                  )}
                  {Array.isArray(state) &&
                    (state.length > 0 ? (
                      <ol className="space-y-4 pb-4 md:space-y-0 md:pb-0">
                        {state.map((episode) => (
                          <EpisodeRow
                            key={episode.id}
                            episode={episode}
                            href={`/watch/show/${showId}/${number}/${episode.number}`}
                          />
                        ))}
                      </ol>
                    ) : (
                      <div className="pb-5">
                        <EmptyState title="No episodes listed yet" />
                      </div>
                    ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </Panel>
  );
}
