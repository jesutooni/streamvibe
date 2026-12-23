import { PosterImage } from "@/components/media/poster-image";

const TILES = 16;

/** Four rows of four posters, cropped at every edge like the design. */
export function PosterCollage({ posters }: { posters: string[] }) {
  return (
    <div
      aria-hidden
      className="relative aspect-[371/357] overflow-hidden rounded-[6px] bg-black-06 ring-6 ring-black-12 md:aspect-[2/1] lg:aspect-[429/382]"
    >
      <div className="absolute top-[-32%] left-[-14%] grid w-[125%] grid-cols-4 gap-5 md:top-[-55%] md:left-[-3%] md:w-[105%] lg:top-[-25%] 2xl:gap-6">
        {Array.from({ length: TILES }, (_, index) => (
          <PosterImage
            key={index}
            path={posters.length > 0 ? posters[index % posters.length] : null}
            alt=""
            sizes="(min-width: 1920px) 122px, (min-width: 1024px) 98px, (min-width: 768px) 24vw, 28vw"
            className="aspect-[97/122]"
          />
        ))}
      </div>
    </div>
  );
}
