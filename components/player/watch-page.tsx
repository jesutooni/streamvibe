import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ErrorState } from "@/components/ui/state-message";
import { demoFilmFor } from "@/config/demo-films";
import { episodeCode, type PlayTarget, progressKey, titleKey } from "@/lib/playback/progress";
import type { MediaType } from "@/lib/tmdb/types";
import type { EpisodeList } from "./episode-drawer";
import { PlayerLoader } from "./player-loader";

function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-2 rounded-control text-body text-grey-60 transition-colors hoverable:hover:text-white"
    >
      <ArrowLeft className="size-5" strokeWidth={1.5} aria-hidden />
      {label}
    </Link>
  );
}

const creditLink = "underline underline-offset-4 transition-colors hoverable:hover:text-white";

interface WatchPageProps {
  target: PlayTarget;
  overview: string;
  episodeList?: EpisodeList;
}

export function WatchPage({ target, overview, episodeList }: WatchPageProps) {
  const { title, episode } = target;
  const film = demoFilmFor(titleKey(title));

  return (
    <div className="container-page pt-[calc(var(--nav-height)+8px)]">
      {/* As wide as fits without pushing the controls below the fold. */}
      <div className="mx-auto w-[min(100%,max(320px,calc((100dvh-var(--nav-height)-92px)*16/9)))]">
        <BackLink href={`/${title.type}/${title.id}`} label={`Back to ${title.title}`} />
        <div className="mt-2">
          <PlayerLoader
            key={progressKey(title, episode)}
            film={film}
            target={target}
            episodeList={episodeList ?? null}
          />
        </div>
        <h1 className="mt-6 text-section font-bold">{title.title}</h1>
        {episode && (
          <p className="mt-1 text-small-heading font-medium">
            {episodeCode(episode)} · {episode.title}
          </p>
        )}
        {overview && <p className="mt-2 max-w-3xl text-body text-grey-60">{overview}</p>}
        <p className="mt-5 max-w-3xl border-t border-black-15 pt-5 text-sm text-grey-60">
          StreamVibe doesn&apos;t have the real {title.type === "movie" ? "film" : "episode"}, so an openly licensed film plays instead:{" "}
          <a href={film.website} target="_blank" rel="noreferrer" className={creditLink}>
            {film.title}
          </a>{" "}
          by the {film.creator}, under{" "}
          <a href={film.licenceUrl} target="_blank" rel="noreferrer" className={creditLink}>
            {film.licence}
          </a>
          .
        </p>
      </div>
    </div>
  );
}

export function WatchUnavailable({ type }: { type: MediaType }) {
  return (
    <div className="container-page pt-[calc(var(--nav-height)+8px)]">
      <BackLink href="/browse" label="Movies & Shows" />
      <h1 className="mt-2 mb-6 text-page font-bold">Watch</h1>
      <ErrorState description={`We couldn't load this ${type}. Try again in a minute.`} />
    </div>
  );
}
