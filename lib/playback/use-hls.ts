"use client";

import type Hls from "hls.js";
import { useEffect, useRef, useState, type RefObject } from "react";

export interface QualityLevel {
  index: number;
  label: string;
}

export type PlaybackError = "network" | "unsupported" | "playback";

/** Highest first. Two levels of the same height also show their bitrate. */
export function describeLevels(levels: { height: number; bitrate: number }[]): QualityLevel[] {
  return levels
    .map(({ height, bitrate }, index) => {
      const shared = levels.filter((level) => level.height === height).length > 1;
      return { index, bitrate, label: shared ? `${height}p (${(bitrate / 1e6).toFixed(1)} Mbps)` : `${height}p` };
    })
    .sort((a, b) => b.bitrate - a.bitrate)
    .map(({ index, label }) => ({ index, label }));
}

/**
 * Plays an HLS stream in a video element. hls.js is downloaded only when this
 * runs. Safari without Media Source support plays the stream itself, without
 * the quality menu.
 */
export function useHls(videoRef: RefObject<HTMLVideoElement | null>, url: string) {
  const hlsRef = useRef<Hls | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<PlaybackError | null>(null);
  const [levels, setLevels] = useState<QualityLevel[]>([]);
  /** -1 is automatic. */
  const [level, setLevelState] = useState(-1);
  const [playingHeight, setPlayingHeight] = useState<number | null>(null);
  const [subtitles, setSubtitles] = useState<string[]>([]);
  /** -1 is off. */
  const [subtitle, setSubtitleState] = useState(-1);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let stopped = false;
    let recovered = false;
    const onNativeError = () => setError("playback");

    async function attach(video: HTMLVideoElement) {
      const { default: Hls } = await import("hls.js");
      if (stopped) return;

      if (!Hls.isSupported()) {
        if (!video.canPlayType("application/vnd.apple.mpegurl")) {
          setError("unsupported");
          return;
        }
        video.addEventListener("error", onNativeError);
        video.src = url;
        return;
      }

      const hls = new Hls({ capLevelToPlayerSize: true });
      hlsRef.current = hls;
      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        setLevels(describeLevels(data.levels));
        setLevelState(-1);
      });
      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => setPlayingHeight(hls.levels[data.level]?.height ?? null));
      hls.on(Hls.Events.SUBTITLE_TRACKS_UPDATED, (_, data) => {
        setSubtitles(data.subtitleTracks.map(({ name, lang }, index) => name || lang || `Track ${index + 1}`));
        hls.subtitleTrack = -1;
        setSubtitleState(-1);
      });
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (!data.fatal) return;
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !recovered) {
          recovered = true;
          hls.recoverMediaError();
          return;
        }
        hls.destroy();
        setError(data.type === Hls.ErrorTypes.NETWORK_ERROR ? "network" : "playback");
      });
      hls.loadSource(url);
      hls.attachMedia(video);
    }

    attach(video).catch(() => {
      if (!stopped) setError("network");
    });

    return () => {
      stopped = true;
      video.removeEventListener("error", onNativeError);
      hlsRef.current?.destroy();
      hlsRef.current = null;
      // Stops the download in Safari. hls.js has already done this elsewhere.
      if (video.hasAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
    };
  }, [videoRef, url, attempt]);

  return {
    error,
    retry() {
      setError(null);
      setAttempt((current) => current + 1);
    },
    levels,
    level,
    playingHeight,
    setLevel(index: number) {
      if (hlsRef.current) hlsRef.current.nextLevel = index;
      setLevelState(index);
    },
    subtitles,
    subtitle,
    setSubtitle(index: number) {
      if (hlsRef.current) hlsRef.current.subtitleTrack = index;
      setSubtitleState(index);
    },
  };
}
