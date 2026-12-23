"use client";

import { Check, Clapperboard, Plus, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { PlayIcon } from "@/components/icons";
import { Button, IconButton } from "@/components/ui/button";
import { continueWatching, watchPath } from "@/lib/playback/progress";
import type { MediaSummary } from "@/lib/tmdb/types";
import { titleKey, useAppStore } from "@/stores/app-store";
import { useToastStore } from "@/stores/toast";
import { TrailerDialog } from "./trailer-dialog";

interface TitleActionsProps {
  title: Pick<MediaSummary, "type" | "id" | "title" | "posterPath">;
  trailerKey: string | null;
}

const iconStyle = "size-12 bg-black-06 2xl:size-14";

/** Play, My List, like and trailer. Shared by the Browse and detail heroes. */
export function TitleActions({ title, trailerKey }: TitleActionsProps) {
  const key = titleKey(title);
  const saved = useAppStore((state) => state.watchlist.some((entry) => titleKey(entry) === key));
  const liked = useAppStore((state) => state.likes.includes(key));
  const toggleWatchlist = useAppStore((state) => state.toggleWatchlist);
  const toggleLike = useAppStore((state) => state.toggleLike);
  const showToast = useToastStore((state) => state.show);

  const progress = useAppStore((state) => state.progress);
  // A show picks up at the episode being watched.
  const current = continueWatching(progress).find((item) => titleKey(item.title) === key);

  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 md:w-auto md:flex-row">
      <Button size="hero" asChild className="w-full md:w-auto">
        <Link href={watchPath(title, current?.episode)}>
          <PlayIcon />
          Play Now
        </Link>
      </Button>
      <div className="flex gap-2 2xl:gap-2.5">
        <IconButton
          label="My List"
          pressed={saved}
          className={iconStyle}
          onClick={() => {
            toggleWatchlist(title);
            showToast({
              title: saved ? "Removed from My List" : "Added to My List",
              description: title.title,
            });
          }}
        >
          {saved ? <Check aria-hidden /> : <Plus aria-hidden />}
        </IconButton>
        <IconButton label="Like" pressed={liked} className={iconStyle} onClick={() => toggleLike(title)}>
          <ThumbsUp aria-hidden className={liked ? "fill-current" : undefined} />
        </IconButton>
        {trailerKey && (
          <TrailerDialog title={title.title} videoKey={trailerKey}>
            <IconButton label="Watch trailer" className={iconStyle}>
              <Clapperboard aria-hidden />
            </IconButton>
          </TrailerDialog>
        )}
      </div>
    </div>
  );
}
