"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Children, type ReactNode } from "react";
import { IconButton } from "@/components/ui/button";
import { CarouselDots } from "@/components/ui/carousel-dots";
import { useCarouselState } from "@/components/ui/use-carousel-state";
import { cn } from "@/lib/cn";

const MAX_DOTS = 10;

interface PanelCarouselProps {
  label: string;
  /** Title row. Its arrows sit on the right, unless `dots` moves them below. */
  title?: ReactNode;
  dots?: boolean;
  /** Pages to assume until the slides are measured. */
  initialPages: number;
  /** Gap between slides, plus any other list classes. */
  listClassName: string;
  slideClassName: string;
  children: ReactNode;
}

/** The round-button carousel used inside detail panels. */
export function PanelCarousel({
  label,
  title,
  dots,
  initialPages,
  listClassName,
  slideClassName,
  children,
}: PanelCarouselProps) {
  const [viewportRef, api] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps", slidesToScroll: "auto" });
  const { selected, count } = useCarouselState(api, initialPages);

  const scroll = (direction: "scrollPrev" | "scrollNext") =>
    api?.[direction](window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const controls = count > 1 && (
    <div role="group" aria-label={`${label} controls`} className="flex items-center gap-2.5">
      <IconButton
        label="Previous"
        className="rounded-full bg-black-08"
        disabled={selected === 0}
        onClick={() => scroll("scrollPrev")}
      >
        <ArrowLeft strokeWidth={1.5} aria-hidden />
      </IconButton>
      {dots && count <= MAX_DOTS && <CarouselDots selected={selected} count={count} />}
      <span className={cn(dots && count > MAX_DOTS ? "text-label text-grey-60" : "sr-only")} aria-live="polite">
        Page {selected + 1} of {count}
      </span>
      <IconButton
        label="Next"
        className="rounded-full bg-black-08"
        disabled={selected >= count - 1}
        onClick={() => scroll("scrollNext")}
      >
        <ArrowRight strokeWidth={1.5} aria-hidden />
      </IconButton>
    </div>
  );

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      {!dots && (
        <div className="mb-5 flex min-h-11 items-center justify-between gap-4 2xl:mb-[30px] 2xl:min-h-14">
          {title}
          {controls}
        </div>
      )}
      {/* The inner padding keeps focus rings from being clipped. */}
      <div ref={viewportRef} className="relative -m-1.5 overflow-hidden p-1.5">
        <ul className={cn("flex touch-pan-y", listClassName)}>
          {Children.map(children, (child) => (
            <li className={cn("min-w-0 shrink-0 grow-0", slideClassName)}>{child}</li>
          ))}
        </ul>
      </div>
      {dots && controls && <div className="mt-5 flex justify-center xl:mt-[30px]">{controls}</div>}
    </div>
  );
}
