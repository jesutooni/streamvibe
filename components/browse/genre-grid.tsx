"use client";

import { useState } from "react";
import { MediaCard } from "@/components/media/media-card";
import { Button } from "@/components/ui/button";
import type { MediaSummary, MediaType, TitlePage } from "@/lib/tmdb/types";

export const gridStyle = "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:grid-cols-5 2xl:gap-[30px]";

interface GenreGridProps {
  type: MediaType;
  genreId: number;
  initial: TitlePage;
}

/** Popularity shifts between requests, so a title can turn up on two pages. */
function appendNew(current: MediaSummary[], added: MediaSummary[]) {
  const seen = new Set(current.map(({ id }) => id));
  return [...current, ...added.filter(({ id }) => !seen.has(id))];
}

export function GenreGrid({ type, genreId, initial }: GenreGridProps) {
  const [titles, setTitles] = useState(initial.titles);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initial.hasMore);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  async function loadMore() {
    setStatus("loading");
    try {
      const response = await fetch(`/api/genre-titles?type=${type}&genre=${genreId}&page=${page + 1}`);
      if (!response.ok) throw new Error(`Responded with ${response.status}`);
      const next = (await response.json()) as TitlePage;
      setTitles((current) => appendNew(current, next.titles));
      setPage(page + 1);
      setHasMore(next.hasMore);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <ul className={gridStyle}>
        {titles.map((title) => (
          <li key={title.id}>
            <MediaCard item={title} meta="release" />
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
      {hasMore && (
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
