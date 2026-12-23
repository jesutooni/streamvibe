import { CalendarDays, Languages, LayoutGrid, Star } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { PosterImage } from "@/components/media/poster-image";
import { cn } from "@/lib/cn";
import type { CrewMember, TitleDetails } from "@/lib/tmdb/types";
import { LocalRating } from "./local-rating";
import { Panel, tagStyle } from "./panel";
import { RatingBox } from "./rating-box";

function Block({ icon, label, children }: { icon?: ReactNode; label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="flex items-center gap-1 text-body font-medium text-grey-60 [&_svg]:size-5 2xl:[&_svg]:size-6">
        {icon}
        {label}
      </dt>
      <dd className="mt-2.5 2xl:mt-3.5">{children}</dd>
    </div>
  );
}

function People({ people }: { people: CrewMember[] }) {
  return (
    <ul className="space-y-2.5">
      {people.map(({ id, name, origin, profilePath }) => (
        <li key={id} className="flex items-center gap-2.5 rounded-control border border-black-15 bg-black-08 p-2.5">
          <PosterImage
            kind="profile"
            path={profilePath}
            alt=""
            sizes="58px"
            className="size-[50px] shrink-0 rounded-control 2xl:size-[58px]"
          />
          <div className="min-w-0">
            <p className="text-body font-medium">{name}</p>
            {origin && <p className="text-label text-grey-60">From {origin}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Facts beside the main column. TMDB can lack any of them, so each block is optional. */
export function InfoPanel({ title, className }: { title: TitleDetails; className?: string }) {
  const { type, releaseDate, languages, genres, makers, composers, voteCount, voteAverage } = title;
  return (
    <Panel aria-label="Details" className={className}>
      <dl className="space-y-6 xl:space-y-[30px]">
        {releaseDate && (
          <Block icon={<CalendarDays strokeWidth={1.5} aria-hidden />} label="Released Year">
            <span className="text-body font-semibold">{releaseDate.slice(0, 4)}</span>
          </Block>
        )}
        {languages.length > 0 && (
          <Block icon={<Languages strokeWidth={1.5} aria-hidden />} label="Spoken Languages">
            <ul className="flex flex-wrap gap-2.5">
              {languages.map((language) => (
                <li key={language} className={tagStyle}>
                  {language}
                </li>
              ))}
            </ul>
          </Block>
        )}
        <Block icon={<Star strokeWidth={1.5} aria-hidden />} label="Ratings">
          <div className="grid grid-cols-2 gap-4 2xl:gap-5">
            <RatingBox name="TMDB" value={voteCount > 0 ? voteAverage / 2 : null} />
            <LocalRating title={title} />
          </div>
        </Block>
        {genres.length > 0 && (
          <Block icon={<LayoutGrid strokeWidth={1.5} aria-hidden />} label="Genres">
            <ul className="flex flex-wrap gap-2.5">
              {genres.map(({ id, name }) => (
                <li key={id}>
                  <Link
                    href={`/browse/${type}/${id}`}
                    // The invisible edge makes a larger touch target.
                    className={cn(
                      tagStyle,
                      "relative transition-colors after:absolute after:-inset-[5px] hoverable:hover:bg-black-15",
                    )}
                  >
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </Block>
        )}
        {makers.length > 0 && (
          <Block label={type === "movie" ? "Director" : "Created by"}>
            <People people={makers} />
          </Block>
        )}
        {composers.length > 0 && (
          <Block label="Music">
            <People people={composers} />
          </Block>
        )}
      </dl>
    </Panel>
  );
}
