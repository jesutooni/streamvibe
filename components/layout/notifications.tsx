"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { Popover } from "radix-ui";
import { PosterImage } from "@/components/media/poster-image";
import { formatReleaseDate } from "@/lib/format";
import type { MediaSummary } from "@/lib/tmdb/types";
import { navIconButton } from "./nav-icon-button";

/** `releases` is null when they couldn't be loaded. */
export function Notifications({ releases }: { releases: MediaSummary[] | null }) {
  return (
    <Popover.Root>
      <Popover.Trigger aria-label="New releases" className={navIconButton}>
        <Bell aria-hidden strokeWidth={1.75} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={12}
          collisionPadding={16}
          aria-labelledby="releases-title"
          className="animate-overlay z-40 w-80 rounded-panel border border-black-15 bg-black-10 p-3"
        >
          <p id="releases-title" className="px-2 pt-1 pb-2 font-semibold">
            New releases
          </p>
          {releases && releases.length > 0 ? (
            <ul>
              {releases.map((movie) => (
                <li key={movie.id}>
                  <Popover.Close asChild>
                    <Link
                      href={`/movie/${movie.id}`}
                      className="flex items-center gap-3 rounded-control p-2 transition-colors hoverable:hover:bg-black-15"
                    >
                      <PosterImage
                        path={movie.posterPath}
                        alt=""
                        sizes="40px"
                        className="aspect-2/3 w-10 shrink-0 rounded-[4px]"
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{movie.title}</span>
                        <span className="block text-xs text-grey-60">
                          {movie.releaseDate && formatReleaseDate(movie.releaseDate)}
                        </span>
                      </span>
                    </Link>
                  </Popover.Close>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-2 pb-2 text-sm text-grey-60">
              {releases ? "Nothing new right now." : "We couldn't load new releases. Try again in a minute."}
            </p>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
