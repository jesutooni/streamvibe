import { Search } from "lucide-react";
import Link from "next/link";
import { gridStyle, TitleGrid } from "@/components/media/title-grid";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state-message";
import { cn } from "@/lib/cn";
import { searchTitles } from "@/lib/tmdb/queries";
import type { SearchFilter } from "@/lib/tmdb/types";

const labels: Record<SearchFilter, string> = { all: "All", movie: "Movies", show: "Shows" };

function searchQuery(query: string, filter: SearchFilter) {
  const params = new URLSearchParams({ q: query });
  if (filter !== "all") params.set("type", filter);
  return params;
}

export function SearchFilters({ query, active }: { query: string; active: SearchFilter }) {
  return (
    <nav
      aria-label="Filter results"
      className="flex h-[61px] w-full rounded-control border border-black-15 bg-black-06 p-[7px] md:w-fit"
    >
      {(Object.keys(labels) as SearchFilter[]).map((filter) => (
        <Link
          key={filter}
          href={`/search?${searchQuery(query, filter)}`}
          prefetch={false}
          scroll={false}
          aria-current={filter === active ? "true" : undefined}
          className={cn(
            "flex flex-1 items-center justify-center rounded-[6px] px-6 text-label font-medium text-grey-60 transition-colors hoverable:hover:text-white",
            filter === active && "bg-black-12 text-white",
          )}
        >
          {labels[filter]}
        </Link>
      ))}
    </nav>
  );
}

export function SearchPrompt() {
  return (
    <EmptyState icon={<Search />} title="What do you want to watch?" description="Type the name of a movie or show above." />
  );
}

export async function SearchResults({ query, filter }: { query: string; filter: SearchFilter }) {
  const results = await searchTitles(query, filter);
  if (!results.ok) return <ErrorState description="Search isn't working right now. Try again in a minute." />;
  if (results.data.titles.length === 0) {
    const what = filter === "all" ? "movies or shows" : labels[filter].toLowerCase();
    return (
      <EmptyState
        icon={<Search />}
        title={`No ${what} match "${query}"`}
        description="Check the spelling, or try a shorter name."
        className="break-words [&_p]:max-w-full"
      />
    );
  }
  return (
    <section aria-labelledby="results-title">
      <h2 id="results-title" className="sr-only">
        Results
      </h2>
      <TitleGrid endpoint={`/api/search?${searchQuery(query, filter)}`} first={results.data} card="titled" />
    </section>
  );
}

export function SearchResultsSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Searching</span>
      <div className={gridStyle}>
        {Array.from({ length: 10 }, (_, index) => (
          <Skeleton key={index} className="aspect-[182/290] rounded-panel" />
        ))}
      </div>
    </div>
  );
}
