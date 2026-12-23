import type { Metadata } from "next";
import { TitleGrid } from "@/components/media/title-grid";
import { GenrePageShell } from "@/components/browse/genre-page-shell";
import { EmptyState, ErrorState } from "@/components/ui/state-message";
import { allGenreParams, resolveGenre, typeLabel } from "@/lib/genre-page";
import { getGenreTitles } from "@/lib/tmdb/queries";

type Props = PageProps<"/browse/[type]/[genre]">;

// Every genre is built ahead of time. Finishing the page before responding also
// lets an unknown genre return a real 404 status.
export const ensureStatic = "navigation";
export const instant = false;
export const generateStaticParams = allGenreParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolved = await resolveGenre(await params);
  if (!resolved.ok) return { title: "Genre" };
  const { type, genre } = resolved.data;
  const name = `${genre.name} ${typeLabel[type]}`;
  return {
    title: name,
    description: `Popular ${name} right now, with ratings, cast and trailers.`,
    alternates: { canonical: `/browse/${type}/${genre.id}` },
  };
}

export default async function GenrePage({ params }: Props) {
  const resolved = await resolveGenre(await params);
  if (!resolved.ok) return <Unavailable />;

  const { type, genre } = resolved.data;
  const titles = await getGenreTitles(type, genre.id, "popular");
  if (!titles.ok) return <Unavailable />;

  return (
    <GenrePageShell
      title={`${genre.name} ${typeLabel[type]}`}
      description="Popular right now."
      back={{ href: type === "show" ? "/browse?tab=shows" : "/browse", label: "Movies & Shows" }}
    >
      {titles.data.titles.length > 0 ? (
        <TitleGrid endpoint={`/api/genre-titles?type=${type}&genre=${genre.id}`} first={titles.data} card="release" />
      ) : (
        <EmptyState title="Nothing in this genre yet" />
      )}
    </GenrePageShell>
  );
}

function Unavailable() {
  return (
    <GenrePageShell title="Genre" description="" back={{ href: "/browse", label: "Movies & Shows" }}>
      <ErrorState description="We couldn't load this genre. Try again in a minute." />
    </GenrePageShell>
  );
}
