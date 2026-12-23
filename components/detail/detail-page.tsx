import type { CSSProperties, ReactNode } from "react";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { heroFrame, TitleHero } from "@/components/media/title-hero";
import { ErrorState } from "@/components/ui/state-message";
import { cn } from "@/lib/cn";
import { interleavePosters } from "@/lib/tmdb/mappers";
import { getEpisodes, getTrending } from "@/lib/tmdb/queries";
import type { MediaType, TitleDetails } from "@/lib/tmdb/types";
import { Cast } from "./cast";
import { InfoPanel } from "./info-panel";
import { Panel, PanelTitle } from "./panel";
import { Reviews } from "./reviews";
import { Seasons } from "./seasons";

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="container-page pt-[calc(var(--nav-height)+30px)] xl:pt-[calc(var(--nav-height)+40px)]">
      {children}
    </div>
  );
}

async function SeasonsPanel({ title }: { title: TitleDetails }) {
  const episodes = await getEpisodes(title.id, title.seasons[0].number);
  return (
    <Seasons showId={title.id} seasons={title.seasons} firstEpisodes={episodes.ok ? episodes.data : null} />
  );
}

export async function DetailPage({ title }: { title: TitleDetails }) {
  const [movies, shows] = await Promise.all([getTrending("movie"), getTrending("show")]);
  const hasSeasons = title.seasons.length > 0;
  const hasCast = title.cast.length > 0;
  const mainPanels = 2 + Number(hasSeasons) + Number(hasCast);

  return (
    <Frame>
      <div className={cn(heroFrame, "overflow-hidden rounded-panel")}>
        <TitleHero title={title} as="h1" preload />
      </div>
      {/* On mobile the facts sit between Description and Cast. On desktop they move to a
          second column spanning every row, and the last row takes up any spare height. */}
      <div
        style={{ "--rows": `repeat(${mainPanels - 1}, auto) 1fr` } as CSSProperties}
        className="mt-(--section-gap) grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-(--rows) xl:grid-cols-[minmax(0,1fr)_416px] 2xl:grid-cols-[minmax(0,1fr)_519px] lg:*:col-start-1"
      >
        {hasSeasons && <SeasonsPanel title={title} />}
        <Panel aria-labelledby="description-title">
          <PanelTitle id="description-title">Description</PanelTitle>
          <p className="mt-2.5 text-body font-medium">{title.overview || "No description is available yet."}</p>
        </Panel>
        <InfoPanel title={title} className="lg:col-start-2! lg:row-start-1 lg:row-end-[-1]" />
        {hasCast && <Cast cast={title.cast} />}
        <Reviews title={{ type: title.type, id: title.id, title: title.title }} reviews={title.reviews} />
      </div>
      <div className="mt-(--section-gap)">
        <CtaBanner posters={interleavePosters(movies.ok ? movies.data : [], shows.ok ? shows.data : [])} />
      </div>
    </Frame>
  );
}

export function DetailUnavailable({ type }: { type: MediaType }) {
  return (
    <Frame>
      <h1 className="mb-6 text-page font-bold">{type === "movie" ? "Movie" : "Show"}</h1>
      <ErrorState description={`We couldn't load this ${type}. Try again in a minute.`} />
    </Frame>
  );
}
