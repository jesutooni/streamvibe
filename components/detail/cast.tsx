import { PosterImage } from "@/components/media/poster-image";
import type { CastMember } from "@/lib/tmdb/types";
import { Panel, PanelTitle } from "./panel";
import { PanelCarousel } from "./panel-carousel";

export function Cast({ cast }: { cast: CastMember[] }) {
  return (
    <Panel aria-labelledby="cast-title">
      <PanelCarousel
        label="Cast"
        title={<PanelTitle id="cast-title">Cast</PanelTitle>}
        initialPages={Math.ceil(cast.length / 8)}
        listClassName="gap-2.5 2xl:gap-5"
        slideClassName="basis-[calc((100%-30px)/4)] md:basis-[calc((100%-70px)/8)] lg:basis-[calc((100%-50px)/6)] xl:basis-[calc((100%-70px)/8)] 2xl:basis-[calc((100%-140px)/8)]"
      >
        {cast.map(({ id, name, character, profilePath }) => {
          const label = character ? `${name} as ${character}` : name;
          return (
            <div key={id} title={label}>
              <PosterImage
                kind="profile"
                path={profilePath}
                alt={label}
                sizes="104px"
                className="aspect-[70/75] md:aspect-square"
              />
            </div>
          );
        })}
      </PanelCarousel>
    </Panel>
  );
}
