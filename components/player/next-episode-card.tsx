"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { episodeCode, type EpisodeRef } from "@/lib/playback/progress";

export const COUNTDOWN_SECONDS = 10;

interface NextEpisodeCardProps {
  episode: EpisodeRef;
  /** The countdown waits while the video is paused. */
  running: boolean;
  onPlay: () => void;
  onCancel: () => void;
}

export function NextEpisodeCard({ episode, running, onPlay, onCancel }: NextEpisodeCardProps) {
  const [left, setLeft] = useState(COUNTDOWN_SECONDS);
  const finish = useEffectEvent(onPlay);

  useEffect(() => {
    if (!running) return;
    if (left === 0) {
      finish();
      return;
    }
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [running, left]);

  return (
    <div className="animate-overlay absolute right-2 bottom-16 z-10 w-[min(300px,calc(100%-24px))] rounded-panel border border-black-20 bg-black-08/95 p-2 md:right-5 md:bottom-28 md:p-4" data-state="open">
      {/* Announced once. A count read out every second would talk over the video. */}
      <p role="status" className="text-xs text-grey-75">
        Next episode<span className="sr-only"> plays soon</span>
        <span aria-hidden> in {left}s</span>
      </p>
      <p className="mt-0.5 truncate text-sm font-semibold">
        {episodeCode(episode)} · {episode.title}
      </p>
      <div className="mt-1.5 flex gap-2 md:mt-2.5">
        <Button onClick={onPlay} className="h-11 flex-1 px-3 2xl:h-11 2xl:text-base">
          Play Next
        </Button>
        <Button variant="secondary" onClick={onCancel} className="h-11 flex-1 px-3 2xl:h-11 2xl:text-base">
          Cancel
        </Button>
      </div>
    </div>
  );
}
