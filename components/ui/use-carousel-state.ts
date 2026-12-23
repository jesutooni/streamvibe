import type useEmblaCarousel from "embla-carousel-react";
import { useCallback, useSyncExternalStore } from "react";

type EmblaApi = ReturnType<typeof useEmblaCarousel>[1];

/**
 * Reads page, page count and scroll progress from Embla. The snapshot is a
 * string so React can compare it by value and skip needless renders.
 */
export function useCarouselState(api: EmblaApi, initialCount = 4) {
  // Until Embla has measured the slides, on the server for example.
  const initial = `0/${initialCount}/0`;
  const subscribe = useCallback(
    (notify: () => void) => {
      api?.on("select", notify).on("scroll", notify).on("reInit", notify);
      return () => {
        api?.off("select", notify).off("scroll", notify).off("reInit", notify);
      };
    },
    [api],
  );

  const snapshot = useSyncExternalStore(
    subscribe,
    () => {
      if (!api) return initial;
      const progress = Math.min(1, Math.max(0, api.scrollProgress()));
      return `${api.selectedScrollSnap()}/${api.scrollSnapList().length}/${progress.toFixed(2)}`;
    },
    () => initial,
  );

  const [selected, count, progress] = snapshot.split("/").map(Number);
  return { selected, count, progress };
}
