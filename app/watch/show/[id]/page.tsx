import { redirect } from "next/navigation";
import { WatchUnavailable } from "@/components/player/watch-page";
import { popularTitleParams, resolveTitle } from "@/lib/detail-page";
import { watchPath } from "@/lib/playback/progress";
import { getEpisodes } from "@/lib/tmdb/queries";

export const ensureStatic = "navigation";
export const instant = false;
export const generateStaticParams = () => popularTitleParams("show");
export const metadata = { title: "Watch", robots: { index: false } };

/** Sends "Play Now" to a show's first episode, which isn't always season 1, episode 1. */
export default async function WatchShowPage({ params }: PageProps<"/watch/show/[id]">) {
  const show = await resolveTitle("show", (await params).id);
  if (!show.ok) return <WatchUnavailable type="show" />;
  const season = show.data.seasons[0];
  // Announced, but nothing to watch yet.
  if (!season) redirect(`/show/${show.data.id}`);
  const episodes = await getEpisodes(show.data.id, season.number);
  if (!episodes.ok) return <WatchUnavailable type="show" />;
  if (episodes.data.length === 0) redirect(`/show/${show.data.id}`);
  redirect(watchPath(show.data, { season: season.number, number: episodes.data[0].number }));
}
