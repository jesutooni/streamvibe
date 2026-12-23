"use client";

import { X } from "lucide-react";
import { TitleCard } from "@/components/media/title-card";
import { IconButton } from "@/components/ui/button";
import { titleKey, useAppStore } from "@/stores/app-store";
import { useToastStore } from "@/stores/toast";
import { focusAfterRemoval, SavedRow } from "./saved-row";

/** Only appears once something has been saved. */
export function MyList() {
  const watchlist = useAppStore((state) => state.watchlist);
  const toggleWatchlist = useAppStore((state) => state.toggleWatchlist);
  const showToast = useToastStore((state) => state.show);
  if (watchlist.length === 0) return null;

  return (
    <SavedRow id="my-list" title="My List" slides="movie">
      {watchlist.map((title) => (
        <TitleCard
          key={titleKey(title)}
          title={title}
          action={
            <IconButton
              label={`Remove ${title.title} from My List`}
              className="relative 2xl:size-11 [&_svg]:size-5"
              onClick={() => {
                toggleWatchlist(title);
                showToast({ title: "Removed from My List", description: title.title });
                focusAfterRemoval("my-list", watchlist.length - 1);
              }}
            >
              <X strokeWidth={1.5} aria-hidden />
            </IconButton>
          }
        />
      ))}
    </SavedRow>
  );
}
