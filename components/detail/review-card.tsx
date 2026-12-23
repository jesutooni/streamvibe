"use client";

import { Trash2 } from "lucide-react";
import { IconButton } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { StarRating } from "@/components/ui/star-rating";
import { excerpt, formatRating, formatReleaseDate } from "@/lib/format";
import type { Review } from "@/lib/tmdb/types";

const EXCERPT_LENGTH = 150;

interface ReviewCardProps {
  review: Review;
  /** Set for reviews written in this browser. */
  onDelete?: () => void;
}

export function ReviewCard({ review, onDelete }: ReviewCardProps) {
  const { author, rating, text } = review;
  // One paragraph, so line breaks don't make cards taller.
  const short = excerpt(text.replace(/\s+/g, " "), EXCERPT_LENGTH);
  const date = review.date && formatReleaseDate(review.date, onDelete ? "short" : "long");

  return (
    <article className="flex h-full flex-col rounded-panel border border-black-15 bg-black-06 p-6 xl:p-[30px] 2xl:p-10">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-small-heading font-medium">{author}</h3>
          <p className="text-label text-grey-60">
            {onDelete && <span className="text-white">Your review · </span>}
            <span className="whitespace-nowrap">{date}</span>
          </p>
        </div>
        {rating !== null && (
          <Chip className="mt-1 pl-2">
            <StarRating value={rating} className="[--star:14px] 2xl:[--star:18px]" />
            <span aria-hidden>{formatRating(rating)}</span>
          </Chip>
        )}
      </div>
      <p className="mt-4 text-body break-words whitespace-pre-line text-grey-60 2xl:mt-5">{short ?? text}</p>
      {(short || onDelete) && (
        <div className="mt-auto flex min-h-11 items-end justify-between pt-2">
          {short && (
            <Dialog>
              <DialogTrigger
                aria-label={`Read more of ${author}'s review`}
                className="min-h-11 rounded-control text-body font-medium underline underline-offset-4 transition-colors hoverable:hover:text-grey-75"
              >
                Read more
              </DialogTrigger>
              <DialogContent title={`${author}'s review`} description={date} className="max-w-2xl">
                <p className="mt-4 text-body break-words whitespace-pre-line text-grey-75">{text}</p>
              </DialogContent>
            </Dialog>
          )}
          {onDelete && (
            <IconButton label="Delete your review" className="ml-auto 2xl:size-11 [&_svg]:size-5" onClick={onDelete}>
              <Trash2 strokeWidth={1.5} aria-hidden />
            </IconButton>
          )}
        </div>
      )}
    </article>
  );
}
