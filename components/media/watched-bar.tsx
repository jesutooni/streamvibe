"use client";

import { useAppStore } from "@/stores/app-store";

export function ProgressLine({ fraction }: { fraction: number }) {
  return (
    <div className="absolute inset-x-2 bottom-2 h-1 overflow-hidden rounded-full bg-black-25">
      <div className="h-full rounded-full bg-red-45" style={{ width: `${fraction * 100}%` }} />
      <span className="sr-only">{Math.round(fraction * 100)}% watched</span>
    </div>
  );
}

/** Shows how much was watched, over the bottom of an image. Nothing if it wasn't started. */
export function WatchedBar({ progressKey }: { progressKey: string }) {
  const saved = useAppStore((state) => state.progress[progressKey]);
  if (!saved) return null;
  return <ProgressLine fraction={saved.completed ? 1 : saved.time / saved.duration} />;
}
