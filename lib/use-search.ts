"use client";

import { useEffect, useState } from "react";
import type { MediaSummary, TitlePage } from "@/lib/tmdb/types";

const DEBOUNCE_MS = 300;
export const MIN_QUERY_LENGTH = 2;

interface Answer {
  query: string;
  /** Null when the request failed. */
  titles: MediaSummary[] | null;
}

/** Results as you type. Waits for a pause, and drops answers to older text. */
export function useSearch(query: string) {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const enabled = query.length >= MIN_QUERY_LENGTH;

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      let titles: MediaSummary[] | null = null;
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        if (response.ok) titles = ((await response.json()) as TitlePage).titles;
      } catch {
        // Reported as a failure below, unless newer text replaced this search.
      }
      if (!controller.signal.aborted) setAnswer({ query, titles });
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, enabled]);

  if (!enabled) return { status: "idle" as const, titles: [] };
  if (answer?.query !== query) return { status: "loading" as const, titles: answer?.titles ?? [] };
  if (!answer.titles) return { status: "error" as const, titles: [] };
  return { status: "done" as const, titles: answer.titles };
}
