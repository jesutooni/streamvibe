import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { PosterImage } from "./poster-image";

interface GenreCardProps {
  name: string;
  href: string;
  /** Up to four are shown. Gaps are filled with the fallback tile. */
  posters: (string | null)[];
  top10?: boolean;
}

export function GenreCard({ name, href, posters, top10 }: GenreCardProps) {
  return (
    <Link
      href={href}
      className="group block rounded-panel border border-black-15 bg-black-10 p-5 transition-colors xl:p-6 2xl:p-[30px] hoverable:hover:border-black-25"
    >
      <div className="relative grid grid-cols-2 gap-[5px]">
        {[0, 1, 2, 3].map((index) => (
          <PosterImage
            key={index}
            path={posters[index] ?? null}
            alt=""
            sizes="(min-width: 1440px) 150px, (min-width: 768px) 16vw, 100px"
            className={top10 ? "aspect-[115/124]" : "aspect-[94/101]"}
          />
        ))}
        <div className="absolute inset-0 bg-linear-to-b from-black-10/0 to-black-10" />
      </div>
      <div className="mt-1 flex items-end justify-between gap-2">
        <span className={cn("min-w-0 font-semibold", top10 ? "text-small-heading" : "text-body")}>
          {top10 && (
            <span className="mb-1 block w-fit rounded-[4px] bg-red-45 px-2 py-1 text-xs font-semibold 2xl:text-base">
              Top 10 In
            </span>
          )}{" "}
          {name}
        </span>
        <ArrowRight
          className="size-5 shrink-0 transition-transform xl:size-6 2xl:size-[30px] hoverable:group-hover:translate-x-1"
          strokeWidth={1.5}
          aria-hidden
        />
      </div>
    </Link>
  );
}
