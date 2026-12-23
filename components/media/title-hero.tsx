import Image from "next/image";
import type { MediaSummary } from "@/lib/tmdb/types";
import { tmdbImage } from "@/lib/tmdb/image";
import { cn } from "@/lib/cn";
import { TitleActions } from "./title-actions";

/** The box around `TitleHero`. */
export const heroFrame =
  "relative isolate flex h-[468px] w-full shrink-0 flex-col justify-end md:h-[560px] xl:h-[709px] 2xl:h-[835px]";

interface TitleHeroProps {
  title: MediaSummary & { overview: string; backdropPath: string | null; trailerKey: string | null };
  as: "h1" | "h2";
  /** Load the image first. Only for the one visible on arrival. */
  preload?: boolean;
  className?: string;
}

/** Backdrop, name, overview and actions. Shared by the Browse slides and detail pages. */
export function TitleHero({ title, as: Heading, preload, className }: TitleHeroProps) {
  return (
    <>
      {title.backdropPath && (
        <Image
          fill
          src={tmdbImage("backdrop", title.backdropPath)}
          alt=""
          // On mobile the image is cropped to a tall box and drawn 832px wide. Asking for
          // about half that is enough behind the fade, and halves the download.
          sizes="(min-width: 768px) 90vw, 440px"
          preload={preload}
          fetchPriority={preload ? "high" : undefined}
          className="-z-20 object-cover object-top"
        />
      )}
      <div aria-hidden className="featured-fade absolute inset-0 -z-10" />
      <div className={cn("flex flex-col items-center px-6 pb-5 text-center md:px-20 2xl:px-[200px]", className)}>
        <Heading className="text-section font-bold">{title.title}</Heading>
        <p className="mt-1 line-clamp-2 max-w-[960px] text-body text-grey-75 max-md:hidden 2xl:max-w-[1200px]">
          {title.overview}
        </p>
        <div className="mt-5 w-full md:mt-6 md:w-auto 2xl:mt-[30px]">
          <TitleActions title={title} trailerKey={title.trailerKey} />
        </div>
      </div>
    </>
  );
}
