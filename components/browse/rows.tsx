import { GenreCard } from "@/components/media/genre-card";
import { MediaCard, type CardMeta } from "@/components/media/media-card";
import { CarouselSection } from "@/components/ui/carousel-section";
import { SectionHeader } from "@/components/ui/section-header";
import { EmptyState, ErrorState } from "@/components/ui/state-message";
import { getGenresWithPosters, getRow, type RowKind } from "@/lib/tmdb/queries";
import type { MediaType } from "@/lib/tmdb/types";

function RowMessage({ title, failed }: { title: string; failed: boolean }) {
  return (
    <div>
      <SectionHeader title={title} as="h3" className="mb-(--heading-gap)" />
      {failed ? (
        <ErrorState description="We couldn't load this row. Try again in a minute." />
      ) : (
        <EmptyState title="Nothing here right now" />
      )}
    </div>
  );
}

interface GenreRowProps {
  type: MediaType;
  title: string;
  top10?: boolean;
}

export async function GenreRow({ type, title, top10 }: GenreRowProps) {
  const genres = await getGenresWithPosters(type, top10 ? "all-time" : "popular");
  if (!genres.ok || genres.data.length === 0) return <RowMessage title={title} failed={!genres.ok} />;

  return (
    <CarouselSection title={title} as="h3" slides={top10 ? "top10" : "genre"}>
      {genres.data.map(({ id, name, posters }) => (
        <GenreCard
          key={id}
          name={name}
          href={`/browse/${type}/${id}${top10 ? "/top-10" : ""}`}
          posters={posters}
          top10={top10}
        />
      ))}
    </CarouselSection>
  );
}

interface TitleRowProps {
  type: MediaType;
  kind: RowKind;
  title: string;
}

/** Four pages of cards at desktop, as in the design. */
const CARD_COUNT = { small: 20, large: 16 };

export async function TitleRow({ type, kind, title }: TitleRowProps) {
  const large = type === "show" || kind === "top";
  const titles = await getRow(type, kind, large ? CARD_COUNT.large : CARD_COUNT.small);
  if (!titles.ok || titles.data.length === 0) return <RowMessage title={title} failed={!titles.ok} />;

  let meta: CardMeta = "trending";
  if (kind === "top") meta = "rated";
  else if (kind === "new" && type === "movie") meta = "release";

  return (
    <CarouselSection title={title} as="h3" slides={large ? "show" : "movie"}>
      {titles.data.map((item) => (
        <MediaCard key={item.id} item={item} meta={meta} />
      ))}
    </CarouselSection>
  );
}
