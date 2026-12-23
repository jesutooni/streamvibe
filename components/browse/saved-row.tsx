import type { ComponentProps } from "react";
import { CarouselSection } from "@/components/ui/carousel-section";

/** Browse row built from this browser's saved data. */
export function SavedRow({ id, ...props }: Omit<ComponentProps<typeof CarouselSection>, "id"> & { id: string }) {
  return (
    <div id={id} tabIndex={-1} className="outline-none [--heading-gap:20px] xl:[--heading-gap:40px]">
      <CarouselSection {...props} />
    </div>
  );
}

/** A removed card takes its focused button with it, so move focus somewhere close. */
export function focusAfterRemoval(rowId: string, remaining: number) {
  document.getElementById(remaining > 0 ? rowId : "main")?.focus({ preventScroll: true });
}
