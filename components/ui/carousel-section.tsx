"use client";

import type { ReactNode } from "react";
import { Carousel } from "./carousel";
import { SectionHeader } from "./section-header";

/** Slide widths that match the designed number of cards per view. */
const slideWidths = {
  genre: "w-[178px] md:w-[calc((100%-40px)/3)] lg:w-[calc((100%-80px)/5)] 2xl:w-[calc((100%-120px)/5)]",
  top10: "w-[232px] md:w-[calc((100%-40px)/3)] lg:w-[calc((100%-60px)/4)] 2xl:w-[calc((100%-90px)/4)]",
  movie: "w-[182px] md:w-[calc((100%-40px)/3)] lg:w-[calc((100%-60px)/4)] xl:w-[calc((100%-80px)/5)] 2xl:w-[calc((100%-120px)/5)]",
  show: "w-[231px] md:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)] xl:w-[calc((100%-60px)/4)] 2xl:w-[calc((100%-90px)/4)]",
};

interface CarouselSectionProps {
  title: string;
  description?: ReactNode;
  slides: keyof typeof slideWidths;
  as?: "h2" | "h3";
  id?: string;
  children: ReactNode;
}

export function CarouselSection({ title, description, slides, as, id, children }: CarouselSectionProps) {
  return (
    <Carousel
      label={title}
      slideClassName={slideWidths[slides]}
      header={(controls) => (
        <SectionHeader title={title} description={description} action={controls} as={as} id={id} />
      )}
    >
      {children}
    </Carousel>
  );
}
