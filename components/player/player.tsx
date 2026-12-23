"use client";

import {
  Captions,
  CaptionsOff,
  LoaderCircle,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  RotateCcw,
  RotateCw,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useReducer,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type SyntheticEvent,
} from "react";
import { PlayIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import type { DemoFilm } from "@/config/demo-films";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/format";
import { episodeCode, type PlayTarget, progressKey, watchPath } from "@/lib/playback/progress";
import { shortcutFor, type PlayerAction } from "@/lib/playback/shortcuts";
import { type PlaybackError, useHls } from "@/lib/playback/use-hls";
import { useAppStore } from "@/stores/app-store";
import { usePlayerPrefs } from "@/stores/player-prefs";
import { EpisodeDrawer, type EpisodeList } from "./episode-drawer";
import { COUNTDOWN_SECONDS, NextEpisodeCard } from "./next-episode-card";
import { PlayerButton } from "./player-button";
import { SeekBar } from "./seek-bar";
import { SettingsMenu } from "./settings-menu";

const SKIP_SECONDS = 10;
const SAVE_EVERY_SECONDS = 5;
const HIDE_CONTROLS_MS = 3000;

const errorText: Record<PlaybackError, string> = {
  network: "The demo film couldn't be loaded. Check your connection and try again.",
  playback: "The demo film stopped unexpectedly.",
  unsupported: "This browser can't play the demo film. Try a recent version of Chrome, Edge, Firefox or Safari.",
};

interface MediaState {
  /** The length is known, so controls work. */
  ready: boolean;
  playing: boolean;
  waiting: boolean;
  ended: boolean;
  time: number;
  duration: number;
  buffered: number;
  /** Saved position on offer, in seconds. */
  resumeFrom: number | null;
}

const initialMedia: MediaState = {
  ready: false,
  playing: false,
  waiting: true,
  ended: false,
  time: 0,
  duration: 0,
  buffered: 0,
  resumeFrom: null,
};

function bufferedEnd(video: HTMLVideoElement) {
  for (let index = 0; index < video.buffered.length; index++) {
    if (video.buffered.start(index) <= video.currentTime + 0.5 && video.buffered.end(index) >= video.currentTime) {
      return video.buffered.end(index);
    }
  }
  return 0;
}

/** Browsers refuse sound before the visitor has interacted. The big play button stays instead. */
function tryPlay(video: HTMLVideoElement) {
  video.play().catch(() => {});
}

/** Sits inside the round arrow, so it doesn't read as "replay". */
function SkipAmount() {
  return (
    <span aria-hidden className="absolute translate-y-px text-[8px] font-bold">
      {SKIP_SECONDS}
    </span>
  );
}

interface PlayerProps {
  film: DemoFilm;
  target: PlayTarget;
  /** Set for shows. */
  episodeList: EpisodeList | null;
}

export function Player({ film, target, episodeList }: PlayerProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSaved = useRef(0);
  /** Where to continue after a failed stream is loaded again. */
  const retryFrom = useRef<number | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // State, not a ref: menus need to know when the element exists.
  const [frame, setFrame] = useState<HTMLElement | null>(null);
  const [media, patch] = useReducer(
    (state: MediaState, change: Partial<MediaState>) => ({ ...state, ...change }),
    initialMedia,
  );
  const [fullscreen, setFullscreen] = useState(false);
  const [active, setActive] = useState(true);
  const [focusInside, setFocusInside] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [nextDismissed, setNextDismissed] = useState(false);
  const { volume, muted, rate } = usePlayerPrefs();
  const saveProgress = useAppStore((state) => state.saveProgress);

  function record(video: HTMLVideoElement) {
    lastSaved.current = video.currentTime;
    saveProgress(target, video.currentTime, video.duration);
  }
  const recordOnExit = useEffectEvent(record);

  // Next.js hides a page instead of removing it, and runs this cleanup either way.
  // It must come before useHls, whose cleanup resets the video.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !frame) return;
    const save = () => recordOnExit(video);
    const saveIfHidden = () => {
      if (document.visibilityState === "hidden") save();
    };
    const trackFullscreen = () => setFullscreen(document.fullscreenElement === frame);
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", saveIfHidden);
    document.addEventListener("fullscreenchange", trackFullscreen);
    // Shortcuts work while the player has focus, so give it focus on arrival.
    if (document.activeElement === document.body) frame.focus({ preventScroll: true });

    return () => {
      save();
      video.pause();
      clearTimeout(hideTimer.current);
      if (document.fullscreenElement === frame) void document.exitFullscreen();
      if (document.pictureInPictureElement === video) void document.exitPictureInPicture();
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", saveIfHidden);
      document.removeEventListener("fullscreenchange", trackFullscreen);
    };
  }, [frame]);

  const stream = useHls(videoRef, film.streamUrl);

  const { next, episode, title } = target;
  const idle = media.playing && !active && !focusInside && !menuOpen;
  const blocked = stream.error !== null || media.resumeFrom !== null;
  const showNext =
    next !== null &&
    !nextDismissed &&
    !blocked &&
    media.ready &&
    (media.ended || media.duration - media.time <= COUNTDOWN_SECONDS);

  function poke() {
    setActive(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setActive(false), HIDE_CONTROLS_MS);
  }

  function togglePlay() {
    const video = videoRef.current;
    if (!video || !media.ready || blocked) return;
    if (video.paused) tryPlay(video);
    else video.pause();
  }

  function seek(time: number) {
    const video = videoRef.current;
    if (!video || !media.ready || blocked) return;
    const bounded = Math.min(Math.max(0, time), video.duration);
    video.currentTime = bounded;
    patch({ time: bounded, ended: false });
  }

  function skip(seconds: number) {
    seek((videoRef.current?.currentTime ?? 0) + seconds);
  }

  function setVolume(value: number) {
    const video = videoRef.current;
    if (!video) return;
    video.volume = Math.min(1, Math.max(0, Math.round(value * 100) / 100));
    video.muted = video.volume === 0;
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted && video.volume === 0) video.volume = 0.5;
    video.muted = !video.muted;
  }

  function toggleFullscreen() {
    const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (frame?.requestFullscreen) frame.requestFullscreen().catch(() => {});
    // iPhones only allow the video itself to go fullscreen.
    else video?.webkitEnterFullscreen?.();
  }

  function togglePictureInPicture() {
    if (document.pictureInPictureElement) void document.exitPictureInPicture();
    else videoRef.current?.requestPictureInPicture().catch(() => {});
  }

  function toggleCaptions() {
    if (stream.subtitles.length > 0) stream.setSubtitle(stream.subtitle === -1 ? 0 : -1);
  }

  function playNext() {
    if (next) router.push(watchPath(title, next));
  }

  function start(from: number) {
    const video = videoRef.current;
    if (!video) return;
    patch({ resumeFrom: null });
    video.currentTime = from;
    tryPlay(video);
    // The button that was clicked is about to disappear.
    frame?.focus({ preventScroll: true });
  }

  const actions: Record<PlayerAction, () => void> = {
    toggle: togglePlay,
    back: () => skip(-SKIP_SECONDS),
    forward: () => skip(SKIP_SECONDS),
    volumeUp: () => setVolume((muted ? 0 : volume) + 0.1),
    volumeDown: () => setVolume((muted ? 0 : volume) - 0.1),
    mute: toggleMute,
    fullscreen: toggleFullscreen,
    captions: toggleCaptions,
  };

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    poke();
    if (event.defaultPrevented) return;
    const action = shortcutFor(event, event.target as Element);
    if (!action) return;
    event.preventDefault();
    actions[action]();
  }

  function handleMetadata({ currentTarget: video }: SyntheticEvent<HTMLVideoElement>) {
    const prefs = usePlayerPrefs.getState();
    video.volume = prefs.volume;
    video.muted = prefs.muted;
    video.playbackRate = prefs.rate;
    patch({ ready: true, duration: video.duration });

    if (retryFrom.current !== null) {
      video.currentTime = retryFrom.current;
      retryFrom.current = null;
      tryPlay(video);
      return;
    }
    const saved = useAppStore.getState().progress[progressKey(title, episode)];
    if (saved && !saved.completed && saved.time < video.duration) patch({ resumeFrom: saved.time });
    else tryPlay(video);
  }

  function handleTimeUpdate({ currentTarget: video }: SyntheticEvent<HTMLVideoElement>) {
    patch({ time: video.currentTime, buffered: bufferedEnd(video) });
    if (Math.abs(video.currentTime - lastSaved.current) >= SAVE_EVERY_SECONDS) record(video);
  }

  /** A mouse click plays or pauses. A tap shows or hides the controls. */
  function handleVideoPointerUp(event: PointerEvent) {
    if (event.pointerType === "mouse") {
      if (event.button === 0) togglePlay();
      return;
    }
    if (idle || !active) poke();
    else setActive(false);
  }

  const VolumeIcon = muted ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const playLabel = media.ended ? "Replay" : media.playing ? "Pause" : "Play";
  const playIcon = media.ended ? <RotateCcw aria-hidden /> : media.playing ? <Pause className="fill-current" strokeWidth={0} aria-hidden /> : <PlayIcon />;

  return (
    <section
      ref={setFrame}
      aria-label="Video player"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onPointerMove={(event) => {
        if (event.pointerType === "mouse") poke();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setActive(false);
      }}
      className={cn(
        // Not `isolate`: the episode drawer has to cover the navbar.
        "relative flex items-center justify-center bg-black outline-none select-none",
        fullscreen ? "size-full" : "aspect-video w-full rounded-panel",
        idle && "cursor-none",
      )}
    >
      <video
        ref={videoRef}
        playsInline
        aria-label={`Demo film: ${film.title}`}
        className={cn("size-full object-contain", !fullscreen && "rounded-panel")}
        onPointerUp={handleVideoPointerUp}
        onDoubleClick={toggleFullscreen}
        onLoadedMetadata={handleMetadata}
        onEmptied={() => patch(initialMedia)}
        onDurationChange={({ currentTarget }) => patch({ duration: currentTarget.duration || 0 })}
        onTimeUpdate={handleTimeUpdate}
        onProgress={({ currentTarget }) => patch({ buffered: bufferedEnd(currentTarget) })}
        onPlay={() => {
          patch({ playing: true, ended: false });
          poke();
        }}
        onPause={({ currentTarget }) => {
          patch({ playing: false });
          record(currentTarget);
        }}
        onWaiting={() => patch({ waiting: true })}
        onPlaying={() => patch({ waiting: false })}
        onCanPlay={() => patch({ waiting: false })}
        onEnded={() => patch({ playing: false, ended: true, waiting: false })}
        onVolumeChange={({ currentTarget }) =>
          usePlayerPrefs.setState({ volume: currentTarget.volume, muted: currentTarget.muted })
        }
        onRateChange={({ currentTarget }) => {
          // Loading a stream resets the speed to 1. Only keep changes made afterwards.
          if (media.ready) usePlayerPrefs.setState({ rate: currentTarget.playbackRate });
        }}
      />

      <p className="pointer-events-none absolute top-0 left-0 z-10 m-2 max-w-[calc(100%-16px)] rounded-[6px] bg-black/70 px-2 py-1 text-[11px] text-grey-90 md:m-4 md:text-xs">
        Demo playback: <cite>{film.title}</cite> ({film.licence.replace(/ [\d.]+$/, "")}, {film.creator})
      </p>

      {media.waiting && !blocked && (
        <div role="status" className="pointer-events-none absolute">
          <LoaderCircle className="size-12 animate-spin text-white motion-reduce:animate-none" strokeWidth={1.5} aria-hidden />
          <span className="sr-only">Loading video</span>
        </div>
      )}

      {stream.error && (
        <div role="alert" className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-panel bg-black/85 px-6 pt-8 text-center">
          <p className="max-w-md text-sm md:text-body">{errorText[stream.error]}</p>
          {stream.error !== "unsupported" && (
            <Button
              className="h-11 2xl:h-11"
              onClick={() => {
                retryFrom.current = lastSaved.current > 0 ? lastSaved.current : null;
                stream.retry();
                frame?.focus({ preventScroll: true });
              }}
            >
              Try again
            </Button>
          )}
        </div>
      )}

      {!stream.error && media.resumeFrom !== null && (
        <div
          role="group"
          aria-label="Resume playback"
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 rounded-panel bg-black/75 px-4 pt-8"
        >
          <p className="text-small-heading font-semibold">You stopped at {formatTime(media.resumeFrom)}</p>
          <div className="flex gap-3">
            <Button autoFocus className="h-11 2xl:h-11" onClick={() => start(media.resumeFrom ?? 0)}>
              Resume
            </Button>
            <Button variant="secondary" className="h-11 2xl:h-11" onClick={() => start(0)}>
              Start Over
            </Button>
          </div>
        </div>
      )}

      {showNext && (
        <NextEpisodeCard
          episode={next}
          running={media.playing || media.ended}
          onPlay={playNext}
          onCancel={() => {
            setNextDismissed(true);
            frame?.focus({ preventScroll: true });
          }}
        />
      )}

      {!blocked && media.ready && (
        <div
          data-testid="player-controls"
          data-visible={!idle}
          onFocus={(event) => setFocusInside(event.target.matches(":focus-visible"))}
          onBlur={() => setFocusInside(false)}
          className={cn("transition-opacity", idle && "pointer-events-none opacity-0")}
        >
          {!media.waiting && !media.playing && !showNext && (
            <PlayerButton
              label={playLabel}
              // Repeats the button in the bar below.
              aria-hidden
              tabIndex={-1}
              onClick={togglePlay}
              className="absolute top-1/2 left-1/2 size-16 -translate-1/2 rounded-full bg-red-45 md:size-20 hoverable:hover:bg-primary-hover [&_svg]:size-8"
            >
              {playIcon}
            </PlayerButton>
          )}
          <div className={cn("absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 to-transparent px-2 pt-10 pb-1 md:px-4 md:pb-3", !fullscreen && "rounded-b-panel")}>
            <div className="px-2">
              <SeekBar time={media.time} duration={media.duration} buffered={media.buffered} onSeek={seek} onStep={skip} />
            </div>
            <div className="flex items-center">
              <PlayerButton label={playLabel} shortcut="K" onClick={togglePlay}>
                {playIcon}
              </PlayerButton>
              <PlayerButton label="Back 10 seconds" shortcut="J" onClick={actions.back} className="max-sm:w-9 max-[359px]:hidden">
                <RotateCcw strokeWidth={1.5} aria-hidden />
                <SkipAmount />
              </PlayerButton>
              <PlayerButton label="Forward 10 seconds" shortcut="L" onClick={actions.forward} className="max-sm:w-9 max-[359px]:hidden">
                <RotateCw strokeWidth={1.5} aria-hidden />
                <SkipAmount />
              </PlayerButton>
              <PlayerButton label={muted ? "Unmute" : "Mute"} shortcut="M" onClick={toggleMute} className="max-sm:w-9">
                <VolumeIcon strokeWidth={1.75} aria-hidden />
              </PlayerButton>
              <input
                type="range"
                aria-label="Volume"
                aria-valuetext={`${Math.round((muted ? 0 : volume) * 100)}%`}
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(event) => setVolume(Number(event.target.value))}
                className="mr-2 h-6 w-20 cursor-pointer accent-red-45 max-md:hidden"
              />
              <p className="px-1 text-xs whitespace-nowrap tabular-nums md:text-sm">
                <span className="sr-only">Time: </span>
                {formatTime(media.time)}
                <span className="text-grey-75 max-sm:hidden"> / {formatTime(media.duration)}</span>
              </p>
              <div className="ml-auto flex items-center">
                {next && (
                  <PlayerButton label={`Next episode: ${episodeCode(next)}`} onClick={playNext} className="max-sm:hidden">
                    <SkipForward strokeWidth={1.75} aria-hidden />
                  </PlayerButton>
                )}
                {stream.subtitles.length > 0 && (
                  <PlayerButton
                    label="Subtitles"
                    shortcut="C"
                    aria-pressed={stream.subtitle !== -1}
                    onClick={toggleCaptions}
                    className="max-sm:hidden"
                  >
                    {stream.subtitle === -1 ? <CaptionsOff strokeWidth={1.75} aria-hidden /> : <Captions strokeWidth={1.75} aria-hidden />}
                  </PlayerButton>
                )}
                {episodeList && episode && (
                  <EpisodeDrawer {...episodeList} current={episode} container={frame} onOpenChange={setMenuOpen} />
                )}
                <SettingsMenu
                  container={frame}
                  onOpenChange={setMenuOpen}
                  levels={stream.levels}
                  level={stream.level}
                  playingHeight={stream.playingHeight}
                  onLevel={stream.setLevel}
                  rate={rate}
                  onRate={(value) => {
                    if (videoRef.current) videoRef.current.playbackRate = value;
                  }}
                  subtitles={stream.subtitles}
                  subtitle={stream.subtitle}
                  onSubtitle={stream.setSubtitle}
                />
                {document.pictureInPictureEnabled && (
                  <PlayerButton label="Picture in picture" onClick={togglePictureInPicture} className="max-sm:hidden">
                    <PictureInPicture2 strokeWidth={1.75} aria-hidden />
                  </PlayerButton>
                )}
                <PlayerButton label={fullscreen ? "Exit fullscreen" : "Fullscreen"} shortcut="F" onClick={toggleFullscreen}>
                  {fullscreen ? <Minimize strokeWidth={1.75} aria-hidden /> : <Maximize strokeWidth={1.75} aria-hidden />}
                </PlayerButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
