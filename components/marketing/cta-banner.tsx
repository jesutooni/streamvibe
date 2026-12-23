import Link from "next/link";
import { PosterImage } from "@/components/media/poster-image";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

interface CtaBannerProps {
  posters: (string | null)[];
  href?: string;
}

const COLUMNS = 9;
const TILE_COUNT = COLUMNS * 4;

/** Mobile only has room for the middle of the wall: three columns, two rows. */
function isShownOnMobile(index: number) {
  const column = index % COLUMNS;
  const row = Math.floor(index / COLUMNS);
  return column >= 3 && column <= 5 && (row === 1 || row === 2);
}

export function CtaBanner({ posters, href = "/subscriptions" }: CtaBannerProps) {
  return (
    <section
      aria-labelledby="cta-title"
      className="relative isolate flex min-h-[344px] flex-col items-center justify-center gap-10 overflow-hidden rounded-panel border border-black-15 bg-black-06 px-[30px] py-12 text-center md:min-h-[236px] md:flex-row md:justify-between md:px-10 md:text-left xl:px-[60px] 2xl:min-h-[313px] 2xl:px-20"
    >
      {posters.length > 0 && (
        <div
          aria-hidden
          className="absolute top-1/2 left-1/2 -z-10 grid w-[146%] -translate-1/2 grid-cols-3 gap-5 md:w-[102%] md:grid-cols-9"
        >
          {Array.from({ length: TILE_COUNT }, (_, index) => (
            <PosterImage
              key={index}
              path={posters[index % posters.length]}
              alt=""
              sizes="(min-width: 768px) 11vw, 160px"
              className={cn(
                "aspect-[124/165] rounded-none md:aspect-[124/75]",
                !isShownOnMobile(index) && "max-md:hidden",
              )}
            />
          ))}
        </div>
      )}
      <div aria-hidden className="cta-overlay absolute inset-0 -z-10" />
      <div>
        <h2 id="cta-title" className="text-section font-bold 2xl:text-page">
          Start your free trial today!
        </h2>
        <p className="mt-2 text-body text-grey-60 md:text-grey-70 2xl:mt-3.5">
          This is a clear and concise call to action that encourages users to sign up for a free
          trial of StreamVibe.
        </p>
      </div>
      <Button asChild>
        <Link href={href}>Start a Free Trial</Link>
      </Button>
    </section>
  );
}
