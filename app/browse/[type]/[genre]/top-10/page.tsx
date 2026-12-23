import type { Metadata } from "next";
import { gridStyle } from "@/components/media/title-grid";
import { GenrePageShell } from "@/components/browse/genre-page-shell";
import { MediaCard } from "@/components/media/media-card";
import { ErrorState } from "@/components/ui/state-message";
import { allGenreParams, resolveGenre, typeLabel } from "@/lib/genre-page";
import { getGenreTitles } from "@/lib/tmdb/queries";

type Props = PageProps<"/browse/[type]/[genre]/top-10">;

// Every genre is built ahead of time. Finishing the page before responding also
// lets an unknown genre return a real 404 status.
export const ensureStatic = "navigation";
export const instant = false;
export const generateStaticParams = allGenreParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolved = await resolveGenre(await params);
  if (!resolved.ok) return { title: "Top 10" };
  const { type, genre } = resolved.data;
  const name = `${genre.name} ${typeLabel[type]}`;
  return {
    title: `Top 10 ${name}`,
    description: `The ten ${name} rated by the most people on TMDB.`,
    alternates: { canonical: `/browse/${type}/${genre.id}/top-10` },
  };
}

export default async function TopTenPage({ params }: Props) {
  const resolved = await resolveGenre(await params);
  const titles = resolved.ok
    ? await getGenreTitles(resolved.data.type, resolved.data.genre.id, "all-time")
    : resolved;

  if (!resolved.ok || !titles.ok) {
    return (
      <GenrePageShell title="Top 10" description="" back={{ href: "/browse", label: "Movies & Shows" }}>
        <ErrorState description="We couldn't load this list. Try again in a minute." />
      </GenrePageShell>
    );
  }

  const { type, genre } = resolved.data;
  return (
    <GenrePageShell
      title={`Top 10 in ${genre.name}`}
      description={`The ${typeLabel[type].toLowerCase()} rated by the most people on TMDB.`}
      back={{ href: `/browse/${type}/${genre.id}`, label: `All ${genre.name} ${typeLabel[type]}` }}
    >
      <ol className={gridStyle}>
        {titles.data.titles.slice(0, 10).map((title, index) => (
          <li key={title.id} className="relative">
            <MediaCard item={title} meta="release" />
            <span
              aria-hidden
              className="pointer-events-none absolute top-0 left-0 flex size-9 items-center justify-center rounded-tl-panel rounded-br-control bg-red-45 text-sm font-bold"
            >
              {index + 1}
            </span>
          </li>
        ))}
      </ol>
    </GenrePageShell>
  );
}
