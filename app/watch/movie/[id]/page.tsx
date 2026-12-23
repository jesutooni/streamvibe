import type { Metadata } from "next";
import { WatchPage, WatchUnavailable } from "@/components/player/watch-page";
import { popularTitleParams } from "@/lib/detail-page";
import { resolveMovie, watchMetadata } from "@/lib/watch-page";

type Props = PageProps<"/watch/movie/[id]">;

// Finishing the page before responding lets an unknown id return a real 404 status.
export const ensureStatic = "navigation";
export const instant = false;
export const generateStaticParams = () => popularTitleParams("movie");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return watchMetadata(await resolveMovie((await params).id));
}

export default async function WatchMoviePage({ params }: Props) {
  const movie = await resolveMovie((await params).id);
  return movie.ok ? <WatchPage {...movie.data} /> : <WatchUnavailable type="movie" />;
}
