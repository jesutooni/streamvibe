import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { MediaType } from "@/lib/tmdb/types";
import { GenreRow, TitleRow } from "./rows";

const content = {
  movie: {
    label: "Movies",
    trending: "Trending Now",
    fresh: "New Releases",
    top: "Must-Watch Movies",
  },
  show: {
    label: "Shows",
    trending: "Trending Shows Now",
    fresh: "New Released Shows",
    top: "Must-Watch Shows",
  },
};

/** On mobile only the section picked in BrowseTabs is shown. */
const mobileVisibility = {
  movie: "max-md:group-has-[[data-active-tab=shows]]/browse:hidden",
  show: "max-md:group-not-has-[[data-active-tab=shows]]/browse:hidden",
};

function Row({ id, children }: { id: string; children: ReactNode }) {
  return <div id={id}>{children}</div>;
}

export function MediaSection({ type }: { type: MediaType }) {
  const { label, trending, fresh, top } = content[type];

  return (
    <section
      aria-labelledby={`${type}-section`}
      className={cn(
        "relative space-y-[60px] rounded-panel border-black-15 [--heading-gap:20px] md:border md:p-6 md:pt-10 lg:p-[30px] lg:pt-10 xl:space-y-20 xl:p-10 xl:[--heading-gap:40px] 2xl:space-y-[100px] 2xl:p-[50px] 2xl:[--heading-gap:50px]",
        mobileVisibility[type],
      )}
    >
      <h2
        id={`${type}-section`}
        className="absolute top-0 left-6 -translate-y-1/2 rounded-[6px] bg-red-45 px-5 py-2 text-body font-semibold max-md:sr-only lg:left-[30px] xl:left-10 2xl:left-[50px]"
      >
        {label}
      </h2>
      <Row id={`${type}-genres`}>
        <GenreRow type={type} title="Our Genres" />
      </Row>
      <Row id={`${type}-popular`}>
        <GenreRow type={type} title="Popular Top 10 In Genres" top10 />
      </Row>
      <Row id={`${type}-trending`}>
        <TitleRow type={type} kind="trending" title={trending} />
      </Row>
      <Row id={`${type}-new`}>
        <TitleRow type={type} kind="new" title={fresh} />
      </Row>
      <Row id={`${type}-top`}>
        <TitleRow type={type} kind="top" title={top} />
      </Row>
    </section>
  );
}
