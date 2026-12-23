import Link from "next/link";
import { ClockIcon, SeasonsIcon, VotesIcon } from "@/components/icons";
import { Chip } from "@/components/ui/chip";
import { StarRating } from "@/components/ui/star-rating";
import { cn } from "@/lib/cn";
import { formatCount, formatReleaseDate, formatRuntime, formatSeasons } from "@/lib/format";
import type { MediaCardItem } from "@/lib/tmdb/types";
import { PosterImage } from "./poster-image";

export type CardMeta = "trending" | "release" | "rated";

interface MediaCardProps {
  item: MediaCardItem;
  /**
   * Which details to show. Missing values are left out.
   * `trending`: length, then votes or seasons. `release`: date. `rated`: length and stars.
   */
  meta?: CardMeta;
}

function LengthChip({ item }: { item: MediaCardItem }) {
  if (!item.runtime) return null;
  return (
    <Chip>
      <ClockIcon />
      <span>
        {formatRuntime(item.runtime)}
        {item.type === "show" && (
          <>
            <span aria-hidden>/ep</span>
            <span className="sr-only"> per episode</span>
          </>
        )}
      </span>
    </Chip>
  );
}

function VoteCount({ count }: { count: number }) {
  return (
    <>
      <span aria-hidden>{formatCount(count)}</span>
      <span className="sr-only">{formatCount(count)} votes</span>
    </>
  );
}

function ReleaseChip({ item }: { item: MediaCardItem }) {
  const date = item.releaseDate && formatReleaseDate(item.releaseDate);
  if (!date) return null;
  return (
    <Chip className="mx-auto px-2.5 xl:px-3">
      <span>
        {/* The narrowest phones only have room for the date. */}
        <span className="max-[359px]:sr-only">{item.type === "movie" ? "Released at " : "First aired "}</span>
        <span className="text-grey-75 xl:hidden">{formatReleaseDate(item.releaseDate!, "short")}</span>
        <span className="text-grey-75 max-xl:hidden">{date}</span>
      </span>
    </Chip>
  );
}

function Meta({ item, meta }: Required<MediaCardProps>) {
  if (meta === "release") return <ReleaseChip item={item} />;

  if (meta === "rated") {
    return (
      <>
        <LengthChip item={item} />
        {item.voteCount > 0 && (
          <Chip className="pl-2">
            <StarRating value={item.voteAverage / 2} className="[--star:14px] 2xl:[--star:18px]" />
            <VoteCount count={item.voteCount} />
          </Chip>
        )}
      </>
    );
  }

  return (
    <>
      <LengthChip item={item} />
      {item.type === "movie" && item.voteCount > 0 && (
        <Chip>
          <VotesIcon />
          <VoteCount count={item.voteCount} />
        </Chip>
      )}
      {item.type === "show" && Boolean(item.seasonCount) && (
        <Chip>
          <SeasonsIcon />
          {formatSeasons(item.seasonCount!)}
        </Chip>
      )}
    </>
  );
}

/** Five movies fit in a row at desktop, but only four of the larger cards. */
function posterRatio(item: MediaCardItem, meta: CardMeta) {
  if (meta === "rated") return "aspect-[207/240] xl:aspect-[253/325] 2xl:aspect-[318/408]";
  if (item.type === "show" && meta === "trending") {
    return "aspect-[207/240] xl:aspect-[253/328] 2xl:aspect-[318/352]";
  }
  return "aspect-[158/199] xl:aspect-[192/232] 2xl:aspect-[243/286]";
}

export function MediaCard({ item, meta = "trending" }: MediaCardProps) {
  return (
    <Link
      href={`/${item.type}/${item.id}`}
      className="group block rounded-panel border border-black-15 bg-black-10 p-3 transition-colors xl:p-4 2xl:p-5 hoverable:hover:border-black-25"
    >
      <PosterImage
        path={item.posterPath}
        alt={item.title}
        sizes="(min-width: 1440px) 20vw, (min-width: 1024px) 25vw, (min-width: 768px) 40vw, 207px"
        className={posterRatio(item, meta)}
      />
      <div className={cn("mt-3 flex min-h-7 items-center justify-between gap-1 xl:mt-4", meta === "release" && "-mx-2")}>
        <Meta item={item} meta={meta} />
      </div>
    </Link>
  );
}
