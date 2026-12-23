"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { titleKey } from "@/lib/playback/progress";
import type { MediaSummary, TitlePage } from "@/lib/tmdb/types";
import { MediaCard } from "./media-card";
import { TitleCard } from "./title-card";

export const gridStyle = "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:grid-cols-5 2xl:gap-[30px]";

interface TitleGridProps {
  /** API address for more titles. The page number is added to it. */
  endpoint: string;
  first: TitlePage;
  /** `release` shows the date under the poster. `titled` shows the name, type and year. */
  card: "release" | "titled";
}

/** Results shift between requests, so a title can turn up on two pages. */
function appendNew(current: MediaSummary[], added: MediaSummary[]) {
  const seen = new Set(current.map(titleKey));
  return [...current, ...added.filter((title) => !seen.has(titleKey(title)))];
}

/** Poster grid with "Load more". Give it a `key` if `endpoint` can change. */
export function TitleGrid({ endpoint, first, card }: TitleGridProps) {
  const [titles, setTitles] = useState(first.titles);
  const [nextPage, setNextPage] = useState(first.nextPage);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  async function loadMore() {
    setStatus("loading");
    try {
      const response = await fetch(`${endpoint}&page=${nextPage}`);
      if (!response.ok) throw new Error(`Responded with ${response.status}`);
      const next = (await response.json()) as TitlePage;
      setTitles((current) => appendNew(current, next.titles));
      setNextPage(next.nextPage);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <ul className={gridStyle}>
        {titles.map((title) => (
          <li key={titleKey(title)}>
            {card === "release" ? <MediaCard item={title} meta="release" /> : <TitleCard title={title} />}
          </li>
        ))}
      </ul>
      <p className="sr-only" role="status">
        {status === "loading" ? "Loading more titles" : `${titles.length} titles shown`}
      </p>
      {status === "error" && (
        <p role="alert" className="mt-8 text-center text-body text-grey-75">
          We couldn&apos;t load more titles. Check your connection and try again.
        </p>
      )}
      {nextPage !== null && (
        <div className="mt-8 flex justify-center">
          {/* Stays focusable while loading, so keyboard users keep their place. */}
          <Button
            variant="secondary"
            aria-disabled={status === "loading"}
            onClick={() => {
              if (status !== "loading") void loadMore();
            }}
          >
            {status === "loading" ? "Loading…" : status === "error" ? "Try again" : "Load more"}
          </Button>
        </div>
      )}
    </>
  );
}
