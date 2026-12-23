"use client";

import type { MediaSummary } from "@/lib/tmdb/types";
import { titleKey, useAppStore } from "@/stores/app-store";
import { RatingBox } from "./rating-box";

/** Average of the reviews written in this browser. */
export function LocalRating({ title }: { title: Pick<MediaSummary, "type" | "id"> }) {
  const key = titleKey(title);
  const average = useAppStore(({ reviews }) => {
    const ratings = reviews.filter((review) => review.title === key).map(({ rating }) => rating);
    return ratings.length > 0 ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : null;
  });
  return <RatingBox name="StreamVibe" value={average} />;
}
