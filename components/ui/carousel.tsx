"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Children, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./button";
import { CarouselDots } from "./carousel-dots";
import { useCarouselState } from "./use-carousel-state";

interface CarouselControlsProps {
  selected: number;
  count: number;
  onPrevious: () => void;
  onNext: () => void;
  label: string;
  className?: string;
}

export function CarouselControls({ selected, count, onPrevious, onNext, label, className }: CarouselControlsProps) {
  return (
    <div
      role="group"
      aria-label={`${label} controls`}
      className={cn(
        "flex shrink-0 items-center gap-3 rounded-panel border border-black-15 bg-black-06 p-[11px] 2xl:gap-4 2xl:p-[15px]",
        className,
      )}
    >
      <IconButton label="Previous" onClick={onPrevious} disabled={selected === 0}>
        <ArrowLeft strokeWidth={1.5} />
      </IconButton>
      <CarouselDots selected={selected} count={count} />
      <span className="sr-only" aria-live="polite">
        Page {selected + 1} of {count}
      </span>
      <IconButton label="Next" onClick={onNext} disabled={selected >= count - 1}>
        <ArrowRight strokeWidth={1.5} />
      </IconButton>
    </div>
  );
}

const THUMB = 20;
const TRACK = 79;

interface CarouselProps {
  /** Names the region and its controls. */
  label: string;
  /** Receives the desktop controls, so a header can place them. */
  header: (controls: ReactNode) => ReactNode;
  /** Width classes for each slide. */
  slideClassName: string;
  children: ReactNode;
}

export function Carousel({ label, header, slideClassName, children }: CarouselProps) {
  const [viewportRef, api] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    slidesToScroll: "auto",
  });
  const { selected, count, progress } = useCarouselState(api);

  const scroll = (direction: "scrollPrev" | "scrollNext") => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    api?.[direction](reduceMotion);
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      {header(
        count > 1 && (
          <CarouselControls
            className="hidden md:flex"
            label={label}
            selected={selected}
            count={count}
            onPrevious={() => scroll("scrollPrev")}
            onNext={() => scroll("scrollNext")}
          />
        ),
      )}
      {/* `relative` clips absolutely positioned descendants, such as sr-only text,
          before Embla loads. On mobile, slides run to the screen edge. The inner padding keeps focus rings from being clipped. */}
      <div ref={viewportRef} className="relative -m-1.5 -mr-(--gutter) mt-[calc(var(--heading-gap)-6px)] overflow-hidden p-1.5 md:-mr-1.5">
        <ul className="flex touch-pan-y gap-5 2xl:gap-[30px]">
          {Children.map(children, (child) => (
            <li className={cn("min-w-0 shrink-0 grow-0 last:mr-(--gutter) md:last:mr-0", slideClassName)}>{child}</li>
          ))}
        </ul>
      </div>
      {count > 1 && (
        <div
          aria-hidden
          className="mx-auto mt-6 h-[5px] overflow-hidden rounded-full bg-black-20 md:hidden"
          style={{ width: TRACK }}
        >
          <div
            className="h-full rounded-full bg-red-45"
            style={{ width: THUMB, transform: `translateX(${progress * (TRACK - THUMB)}px)` }}
          />
        </div>
      )}
    </div>
  );
}
