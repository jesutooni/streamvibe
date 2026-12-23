"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { PlayIcon } from "@/components/icons";
import { PosterImage } from "@/components/media/poster-image";
import { ProgressLine } from "@/components/media/watched-bar";
import { IconButton } from "@/components/ui/button";
import { CarouselSection } from "@/components/ui/carousel-section";
import { type ContinueItem, continueWatching, episodeCode, titleKey, watchPath } from "@/lib/playback/progress";
import { useAppStore } from "@/stores/app-store";
import { useToastStore } from "@/stores/toast";

function timeLeft(seconds: number | null) {
  if (seconds === null) return "Up next";
  const minutes = Math.ceil(seconds / 60);
  return `${minutes}min left`;
}

function ContinueCard({ item, onRemove }: { item: ContinueItem; onRemove: () => void }) {
  const { title, episode, image, fraction, secondsLeft } = item;
  return (
    <div className="group relative rounded-panel border border-black-15 bg-black-10 p-3 transition-colors xl:p-4 2xl:p-5 hoverable:hover:border-black-25">
      <div className="relative">
        <PosterImage
          kind={image?.kind ?? "backdrop"}
          path={image?.path ?? null}
          alt=""
          sizes="(min-width: 1440px) 300px, (min-width: 768px) 45vw, 207px"
          className="aspect-video"
        />
        <span
          aria-hidden
          className="absolute top-1/2 left-1/2 flex size-11 -translate-1/2 items-center justify-center rounded-full bg-black-08/70 transition-colors [&_svg]:size-5 hoverable:group-hover:bg-red-45"
        >
          <PlayIcon />
        </span>
        {fraction > 0 && <ProgressLine fraction={fraction} />}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <h4 className="truncate text-body font-semibold">
            {/* Covers the whole card, except the remove button. */}
            <Link href={watchPath(title, episode)} className="after:absolute after:inset-0 after:rounded-panel">
              {title.title}
            </Link>
          </h4>
          <p className="truncate text-label text-grey-60">
            {episode && `${episodeCode(episode)} · `}
            {timeLeft(secondsLeft)}
          </p>
        </div>
        <IconButton
          label={`Remove ${title.title} from Continue Watching`}
          className="relative 2xl:size-11 [&_svg]:size-5"
          onClick={onRemove}
        >
          <X strokeWidth={1.5} aria-hidden />
        </IconButton>
      </div>
    </div>
  );
}

/** Only appears once something has been started. */
export function ContinueWatching() {
  const progress = useAppStore((state) => state.progress);
  const clearProgress = useAppStore((state) => state.clearProgress);
  const showToast = useToastStore((state) => state.show);
  const items = continueWatching(progress);
  if (items.length === 0) return null;

  return (
    <div id="continue-watching" tabIndex={-1} className="outline-none [--heading-gap:20px] xl:[--heading-gap:40px]">
      <CarouselSection title="Continue Watching" slides="show">
        {items.map((item) => (
          <ContinueCard
            key={titleKey(item.title)}
            item={item}
            onRemove={() => {
              clearProgress(item.title);
              showToast({ title: "Removed from Continue Watching", description: item.title.title });
              // The button is gone, so keep keyboard users in place.
              const target = document.getElementById(items.length > 1 ? "continue-watching" : "main");
              target?.focus({ preventScroll: true });
            }}
          />
        ))}
      </CarouselSection>
    </div>
  );
}
