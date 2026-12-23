import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseTabs, BrowseTabsView } from "@/components/browse/browse-tabs";
import { ContinueWatching } from "@/components/browse/continue-watching";
import { HeroCarousel } from "@/components/browse/hero-carousel";
import { MediaSection } from "@/components/browse/media-section";
import { MyList } from "@/components/browse/my-list";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { ErrorState } from "@/components/ui/state-message";
import { backdropImages, openGraphBase } from "@/lib/metadata";
import { interleavePosters } from "@/lib/tmdb/mappers";
import { getFeatured, getTrending } from "@/lib/tmdb/queries";

export async function generateMetadata(): Promise<Metadata> {
  const featured = await getFeatured();
  return {
    title: "Movies & Shows",
    description: "Browse trending, new and top rated movies and shows by genre.",
    alternates: { canonical: "/browse" },
    openGraph: {
      ...openGraphBase,
      images: backdropImages(featured.ok ? featured.data[0]?.backdropPath : null),
    },
  };
}

export default async function BrowsePage() {
  const [featured, movies, shows] = await Promise.all([
    getFeatured(),
    getTrending("movie"),
    getTrending("show"),
  ]);

  return (
    <div className="container-page pt-[calc(var(--nav-height)+30px)] xl:pt-[calc(var(--nav-height)+40px)]">
      <h1 className="sr-only">Movies & Shows</h1>
      {featured.ok && featured.data.length > 0 ? (
        <HeroCarousel titles={featured.data} />
      ) : (
        <ErrorState description="We couldn't load the featured titles. Try again in a minute." />
      )}
      <div className="group/browse mt-(--section-gap) space-y-[60px] md:space-y-(--section-gap)">
        <ContinueWatching />
        <MyList />
        {/* The query string isn't known while prerendering. */}
        <Suspense fallback={<BrowseTabsView active="movies" />}>
          <BrowseTabs />
        </Suspense>
        <MediaSection type="movie" />
        <MediaSection type="show" />
        <CtaBanner posters={interleavePosters(movies.ok ? movies.data : [], shows.ok ? shows.data : [])} />
      </div>
    </div>
  );
}
