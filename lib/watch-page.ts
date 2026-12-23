import "server-only";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveTitle } from "@/lib/detail-page";
import { parseInteger } from "@/lib/params";
import { episodeCode, type EpisodeRef, type PlayTarget } from "@/lib/playback/progress";
import { type Result, success } from "@/lib/result";
import { getEpisodes } from "@/lib/tmdb/queries";
import type { Episode, SeasonSummary, TitleDetails } from "@/lib/tmdb/types";

function toRef(season: number, { number, title, stillPath }: Episode): EpisodeRef {
  return { season, number, title, stillPath };
}

function toTarget(details: TitleDetails, episode: EpisodeRef | null, next: EpisodeRef | null): PlayTarget {
  const { type, id, title, posterPath, backdropPath } = details;
  return { title: { type, id, title, posterPath }, backdropPath, episode, next };
}

export async function resolveMovie(rawId: string): Promise<Result<{ target: PlayTarget; overview: string }>> {
  const movie = await resolveTitle("movie", rawId);
  if (!movie.ok) return movie;
  return success({ target: toTarget(movie.data, null, null), overview: movie.data.overview });
}

/** The first episode of the following season. Specials are never next. */
async function firstOfNextSeason(showId: number, seasons: SeasonSummary[], season: number) {
  const following = seasons.find(({ number }) => season > 0 && number > season);
  if (!following) return null;
  const episodes = await getEpisodes(showId, following.number);
  return episodes.ok && episodes.data.length > 0 ? toRef(following.number, episodes.data[0]) : null;
}

export interface EpisodeParams {
  id: string;
  season: string;
  episode: string;
}

interface ResolvedEpisode {
  target: PlayTarget;
  overview: string;
  seasons: SeasonSummary[];
  episodes: Episode[];
}

export async function resolveEpisode(params: EpisodeParams): Promise<Result<ResolvedEpisode>> {
  const season = parseInteger(params.season, { min: 0, max: 10_000 });
  const number = parseInteger(params.episode, { min: 0, max: 100_000 });
  // `01` would be a second address for the same episode.
  if (season === null || number === null) notFound();
  if (String(season) !== params.season || String(number) !== params.episode) notFound();

  const show = await resolveTitle("show", params.id);
  if (!show.ok) return show;
  const { id, seasons } = show.data;
  if (!seasons.some((entry) => entry.number === season)) notFound();

  const episodes = await getEpisodes(id, season);
  if (!episodes.ok) {
    if (episodes.reason === "not-found") notFound();
    return episodes;
  }
  const index = episodes.data.findIndex((episode) => episode.number === number);
  if (index === -1) notFound();

  const following = episodes.data[index + 1];
  const next = following ? toRef(season, following) : await firstOfNextSeason(id, seasons, season);
  return success({
    target: toTarget(show.data, toRef(season, episodes.data[index]), next),
    overview: episodes.data[index].overview,
    seasons,
    episodes: episodes.data,
  });
}

export function watchMetadata(result: Result<{ target: PlayTarget }>): Metadata {
  const robots = { index: false };
  if (!result.ok) return { title: "Watch", robots };
  const { title, episode } = result.data.target;
  return { title: `Watch ${title.title}${episode ? ` ${episodeCode(episode)}` : ""}`, robots };
}
