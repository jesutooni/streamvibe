"use client";

import { useState, type PointerEvent } from "react";
import { formatTime } from "@/lib/format";

interface SeekBarProps {
  time: number;
  duration: number;
  /** End of the downloaded part, in seconds. */
  buffered: number;
  onSeek: (time: number) => void;
  /** Moves from the video's exact position, which can be ahead of `time`. */
  onStep: (seconds: number) => void;
}

const ARROW_SECONDS = 5;

const percent = (value: number, total: number) => (total > 0 ? Math.min(100, (value / total) * 100) : 0);

/** A native slider under a drawn track, so keyboard and screen reader support come free. */
export function SeekBar({ time, duration, buffered, onSeek, onStep }: SeekBarProps) {
  const [hover, setHover] = useState<number | null>(null);

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    setHover(Math.min(1, Math.max(0, (event.clientX - left) / width)));
  }

  return (
    <div
      className="group/seek relative flex h-6 items-center"
      onPointerMove={handleMove}
      onPointerLeave={() => setHover(null)}
    >
      <input
        type="range"
        aria-label="Seek"
        aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
        min={0}
        max={duration || 0}
        step={1}
        value={Math.floor(time)}
        disabled={!duration}
        onChange={(event) => onSeek(Number(event.target.value))}
        onKeyDown={(event) => {
          const direction = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
          if (!direction) return;
          event.preventDefault();
          onStep(direction * ARROW_SECONDS);
        }}
        className="peer absolute inset-0 z-10 w-full cursor-pointer touch-none opacity-0 disabled:cursor-default"
      />
      <div className="relative h-1 w-full overflow-hidden rounded-full bg-white/25 transition-[height] peer-focus-visible:h-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-white hoverable:group-hover/seek:h-1.5">
        <div className="absolute inset-y-0 left-0 bg-white/35" style={{ width: `${percent(buffered, duration)}%` }} />
        <div className="absolute inset-y-0 left-0 bg-red-45" style={{ width: `${percent(time, duration)}%` }} />
      </div>
      <span
        aria-hidden
        className="pointer-events-none absolute size-3.5 -translate-x-1/2 rounded-full bg-red-45"
        style={{ left: `${percent(time, duration)}%` }}
      />
      {hover !== null && duration > 0 && (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-full -translate-x-1/2 rounded-[6px] bg-black-06 px-2 py-1 text-xs font-medium tabular-nums"
          style={{ left: `clamp(24px, ${hover * 100}%, 100% - 24px)` }}
        >
          {formatTime(hover * duration)}
        </span>
      )}
    </div>
  );
}
