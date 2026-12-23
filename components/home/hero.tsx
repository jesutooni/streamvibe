import Link from "next/link";
import { PlayIcon } from "@/components/icons";
import { AbstractMark } from "@/components/marketing/abstract-mark";
import { PosterImage } from "@/components/media/poster-image";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const ROWS = 4;
const COLUMNS = 9;

/** Four rows of nine. Mobile keeps the middle five columns, so hidden posters aren't downloaded. */
function PosterWall({ posters }: { posters: string[] }) {
  return (
    <div aria-hidden className="absolute inset-x-0 top-0 -z-10 overflow-hidden">
      <div className="relative left-1/2 grid w-[101.2%] min-w-[625px] -translate-x-1/2 grid-cols-5 gap-2.5 md:min-w-[1133px] md:grid-cols-9">
        {Array.from({ length: ROWS * COLUMNS }, (_, index) => {
          const column = index % COLUMNS;
          return (
            <PosterImage
              key={index}
              path={posters.length > 0 ? posters[index % posters.length] : null}
              alt=""
              sizes="(min-width: 1120px) 11vw, 117px"
              className={cn("aspect-[117/137] md:aspect-[153/201]", (column < 2 || column > 6) && "max-md:hidden")}
            />
          );
        })}
      </div>
      <div className="hero-fade absolute inset-0" />
    </div>
  );
}

export function HomeHero({ posters }: { posters: string[] }) {
  return (
    <section aria-labelledby="hero-title" className="relative isolate">
      <PosterWall posters={posters} />
      <div className="container-page flex flex-col items-center pt-36 text-center xl:pt-[200px] 2xl:pt-[220px]">
        <AbstractMark />
        <h1 id="hero-title" className="mt-12 text-hero font-bold xl:mt-[100px]">
          The Best Streaming Experience
        </h1>
        <p className="mt-2 max-w-[1120px] text-body text-grey-60 2xl:mt-3.5 2xl:max-w-[1300px]">
          StreamVibe is the best streaming experience for watching your favorite movies and shows on
          demand, anytime, anywhere.
          <span className="max-md:hidden">
            {" "}
            With StreamVibe, you can enjoy a wide variety of content, including the latest
            blockbusters, classic movies, popular TV shows, and more. You can also create your own
            watchlists, so you can easily find the content you want to watch.
          </span>
        </p>
        <Button size="hero" asChild className="mt-[30px] xl:mt-9 2xl:mt-[50px]">
          <Link href="/browse">
            <PlayIcon />
            Start Watching Now
          </Link>
        </Button>
      </div>
    </section>
  );
}
