"use client";

import { MessageSquare, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/state-message";
import type { MediaSummary, Review } from "@/lib/tmdb/types";
import { titleKey, useAppStore } from "@/stores/app-store";
import { useToastStore } from "@/stores/toast";
import { Panel, PanelTitle } from "./panel";
import { PanelCarousel } from "./panel-carousel";
import { ReviewCard } from "./review-card";
import { ReviewForm } from "./review-form";

interface ReviewsProps {
  title: Pick<MediaSummary, "type" | "id" | "title">;
  reviews: Review[];
}

/** Reviews written in this browser, then TMDB's. */
export function Reviews({ title, reviews }: ReviewsProps) {
  const key = titleKey(title);
  const allLocal = useAppStore((state) => state.reviews);
  const addReview = useAppStore((state) => state.addReview);
  const deleteReview = useAppStore((state) => state.deleteReview);
  const showToast = useToastStore((state) => state.show);
  const [open, setOpen] = useState(false);
  const addButton = useRef<HTMLButtonElement>(null);

  const local = allLocal.filter((review) => review.title === key);
  const total = local.length + reviews.length;

  return (
    <Panel aria-labelledby="reviews-title">
      <div className="mb-5 flex items-center justify-between gap-4 xl:mb-[30px] 2xl:mb-10">
        <PanelTitle id="reviews-title">Reviews</PanelTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button ref={addButton} variant="secondary" className="gap-1 px-4 2xl:px-5">
              <Plus className="size-5 2xl:size-6" strokeWidth={1.5} aria-hidden />
              Add Your Review
            </Button>
          </DialogTrigger>
          <DialogContent title={`Review ${title.title}`} description="Saved in this browser only. Nobody else will see it.">
            <ReviewForm
              onSubmit={(draft) => {
                addReview({ ...draft, title: key });
                setOpen(false);
                showToast({ title: "Review saved", description: title.title });
              }}
            />
          </DialogContent>
        </Dialog>
      </div>
      {total > 0 ? (
        <PanelCarousel
          // Starts again from the first page, where a new review appears.
          key={local.length}
          dots
          label="Reviews"
          initialPages={Math.ceil(total / 2)}
          listClassName="gap-5"
          slideClassName="basis-full md:basis-[calc((100%-20px)/2)] lg:basis-full xl:basis-[calc((100%-20px)/2)]"
        >
          {[
            ...local.map((review) => (
              <ReviewCard
                key={review.id}
                review={{ ...review, author: review.name }}
                onDelete={() => {
                  deleteReview(review.id);
                  showToast({ title: "Review deleted", description: title.title });
                  addButton.current?.focus();
                }}
              />
            )),
            ...reviews.map((review) => <ReviewCard key={review.id} review={review} />),
          ]}
        </PanelCarousel>
      ) : (
        <EmptyState icon={<MessageSquare />} title="No reviews yet" description="Be the first to write one." className="bg-black-06" />
      )}
    </Panel>
  );
}
