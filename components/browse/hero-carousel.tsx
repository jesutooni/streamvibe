"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useEffect, useState, type FocusEvent } from "react";
import { heroFrame, TitleHero } from "@/components/media/title-hero";
import { IconButton } from "@/components/ui/button";
import { CarouselDots } from "@/components/ui/carousel-dots";
import { useCarouselState } from "@/components/ui/use-carousel-state";
import type { FeaturedTitle } from "@/lib/tmdb/types";
import { useMediaQuery } from "@/lib/use-media-query";

const ADVANCE_MS = 7_000;
// Mobile has no pause button in the design, and touch screens can't pause on hover.
const AUTOPLAY_QUERY = "(min-width: 48rem) and (hover: hover) and (prefers-reduced-motion: no-preference)";

function Slide({ title, first, active }: { title: FeaturedTitle; first: boolean; active: boolean }) {
  return (
    <li
      aria-roledescription="slide"
      aria-label={title.title}
      inert={!active}
      className={heroFrame}
    >
      <TitleHero title={title} as="h2" preload={first} className="md:pb-[104px] 2xl:pb-[124px]" />
    </li>
  );
}

export function HeroCarousel({ titles }: { titles: FeaturedTitle[] }) {
  const [viewportRef, api] = useEmblaCarousel({ loop: true });
  const { selected } = useCarouselState(api, titles.length);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const canAutoplay = useMediaQuery(AUTOPLAY_QUERY) && titles.length > 1;
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const playing = canAutoplay && !paused && !hovered && !focused;

  useEffect(() => {
    if (!playing || !api) return;
    const timer = setTimeout(() => {
      if (!document.hidden) api.scrollNext();
    }, ADVANCE_MS);
    // `selected` restarts the wait after every slide change.
    return () => clearTimeout(timer);
  }, [playing, api, selected]);

  function handleBlur(event: FocusEvent) {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured titles"
      className="relative"
      onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
    >
      <div ref={viewportRef} className="overflow-hidden rounded-panel">
        <ul className="flex touch-pan-y">
          {titles.map((title, index) => (
            <Slide key={`${title.type}-${title.id}`} title={title} first={index === 0} active={index === selected} />
          ))}
        </ul>
      </div>
      <p className="sr-only" aria-live={playing ? "off" : "polite"}>
        Slide {selected + 1} of {titles.length}: {titles[selected]?.title}
      </p>
      {titles.length > 1 && (
        <div className="pointer-events-none absolute inset-x-10 bottom-5 hidden items-center justify-between md:flex 2xl:inset-x-[50px] *:pointer-events-auto">
          <IconButton label="Previous title" className="size-12 bg-black-06" onClick={() => api?.scrollPrev(reduceMotion)}>
            <ArrowLeft strokeWidth={1.5} aria-hidden />
          </IconButton>
          <div className="flex items-center gap-2">
            <CarouselDots selected={selected} count={titles.length} />
            {canAutoplay && (
              <button
                type="button"
                aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
                onClick={() => setPaused(!paused)}
                className="flex size-6 items-center justify-center rounded-control text-grey-60 transition-colors hoverable:hover:text-white"
              >
                {paused ? <Play className="size-3.5 fill-current" aria-hidden /> : <Pause className="size-3.5 fill-current" aria-hidden />}
              </button>
            )}
          </div>
          <IconButton label="Next title" className="size-12 bg-black-06" onClick={() => api?.scrollNext(reduceMotion)}>
            <ArrowRight strokeWidth={1.5} aria-hidden />
          </IconButton>
        </div>
      )}
    </section>
  );
}
