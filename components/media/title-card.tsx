import Link from "next/link";
import type { ReactNode } from "react";
import type { SavedTitle } from "@/lib/playback/progress";
import { PosterImage } from "./poster-image";

interface TitleCardProps {
  title: SavedTitle & { releaseDate?: string | null };
  /** A button beside the name, such as "remove". */
  action?: ReactNode;
}

/** A card that shows its name, for search and saved titles, where posters are often missing. */
export function TitleCard({ title, action }: TitleCardProps) {
  const year = title.releaseDate?.slice(0, 4);
  return (
    <div className="relative rounded-panel border border-black-15 bg-black-10 p-3 transition-colors xl:p-4 2xl:p-5 hoverable:hover:border-black-25">
      <PosterImage
        path={title.posterPath}
        alt=""
        sizes="(min-width: 1440px) 20vw, (min-width: 1024px) 25vw, (min-width: 768px) 30vw, 45vw"
        className="aspect-[158/199] xl:aspect-[192/232] 2xl:aspect-[243/286]"
      />
      <div className="mt-3 flex items-center gap-2 xl:mt-4">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-body font-semibold">
            {/* Covers the whole card, except the action. */}
            <Link href={`/${title.type}/${title.id}`} title={title.title} className="after:absolute after:inset-0 after:rounded-panel">
              {title.title}
            </Link>
          </h3>
          <p className="truncate text-label text-grey-60">
            {title.type === "movie" ? "Movie" : "Show"}
            {year && ` · ${year}`}
          </p>
        </div>
        {action}
      </div>
    </div>
  );
}
