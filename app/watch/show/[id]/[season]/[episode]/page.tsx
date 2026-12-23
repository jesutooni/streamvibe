import type { Metadata } from "next";
import { WatchPage, WatchUnavailable } from "@/components/player/watch-page";
import { popularTitleParams } from "@/lib/detail-page";
import { resolveEpisode, watchMetadata } from "@/lib/watch-page";

type Props = PageProps<"/watch/show/[id]/[season]/[episode]">;

export const ensureStatic = "navigation";
export const instant = false;

export async function generateStaticParams() {
  const shows = await popularTitleParams("show");
  // Next.js needs at least one. The rest are built on first visit.
  return shows.slice(0, 1).map(({ id }) => ({ id, season: "1", episode: "1" }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return watchMetadata(await resolveEpisode(await params));
}

export default async function WatchEpisodePage({ params }: Props) {
  const result = await resolveEpisode(await params);
  if (!result.ok) return <WatchUnavailable type="show" />;
  const { target, overview, seasons, episodes } = result.data;
  return (
    <WatchPage target={target} overview={overview} episodeList={{ showId: target.title.id, seasons, episodes }} />
  );
}
