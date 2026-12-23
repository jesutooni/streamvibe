import { Clock, Layers, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { Chip } from "@/components/ui/chip";
import { StarRating } from "@/components/ui/star-rating";
import { formatCount, formatReleaseDate, formatRuntime, formatSeasons } from "@/lib/format";
import { PosterImage } from "./poster-image";

export interface MediaCardItem {
  type: "movie" | "show";
  id: number;
  title: string;
  posterPath: string | null;
  runtime?: number | null;
  seasonCount?: number | null;
  releaseDate?: string | null;
  voteCount?: number;
  /** TMDB score out of 10. */
  voteAverage?: number;
}

interface MediaCardProps {
  item: MediaCardItem;
  /**
   * Which details to show. Missing values are left out.
   * `trending`: length, then votes or seasons. `release`: date. `rated`: length and stars.
   */
  meta?: "trending" | "release" | "rated";
}

function VotesChip({ count }: { count: number }) {
  return (
    <Chip>
      <ThumbsUp aria-hidden />
      <span aria-hidden>{formatCount(count)}</span>
      <span className="sr-only">{formatCount(count)} votes</span>
    </Chip>
  );
}

function LengthChip({ minutes }: { minutes: number }) {
  return (
    <Chip>
      <Clock aria-hidden />
      {formatRuntime(minutes)}
    </Chip>
  );
}

function Meta({ item, meta }: Required<MediaCardProps>) {
  if (meta === "release") {
    const date = item.releaseDate && formatReleaseDate(item.releaseDate);
    return date ? <Chip className="mx-auto">Released at {date}</Chip> : null;
  }

  const length = item.runtime ? <LengthChip minutes={item.runtime} /> : null;

  if (meta === "rated") {
    return (
      <>
        {length}
        {item.voteCount ? (
          <Chip>
            <StarRating value={(item.voteAverage ?? 0) / 2} className="[--star:12px] xl:[--star:14px]" />
            <span aria-hidden>{formatCount(item.voteCount)}</span>
            <span className="sr-only">{formatCount(item.voteCount)} votes</span>
          </Chip>
        ) : null}
      </>
    );
  }

  return (
    <>
      {length}
      {item.type === "show"
        ? item.seasonCount ? (
            <Chip>
              <Layers aria-hidden />
              {formatSeasons(item.seasonCount)}
            </Chip>
          ) : null
        : item.voteCount ? (
            <VotesChip count={item.voteCount} />
          ) : null}
    </>
  );
}

const posterRatio = {
  trending: "aspect-[184/240]",
  release: "aspect-[184/240]",
  rated: "aspect-[245/310]",
};

export function MediaCard({ item, meta = "trending" }: MediaCardProps) {
  return (
    <Link
      href={`/${item.type}/${item.id}`}
      className="group block rounded-panel border border-black-15 bg-black-10 p-3 transition-colors md:p-5 hoverable:hover:border-black-25"
    >
      <PosterImage
        path={item.posterPath}
        alt={item.title}
        sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 232px"
        className={posterRatio[meta]}
      />
      <div className="mt-3 flex min-h-[26px] flex-wrap items-center justify-between gap-1.5 xl:mt-4">
        <Meta item={item} meta={meta} />
      </div>
    </Link>
  );
}
