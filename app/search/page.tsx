import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchForm } from "@/components/search/search-form";
import {
  SearchFilters,
  SearchPrompt,
  SearchResults,
  SearchResultsSkeleton,
} from "@/components/search/search-results";
import { parseQuery } from "@/lib/params";
import { isSearchFilter, type SearchFilter } from "@/lib/tmdb/types";

export const metadata: Metadata = { title: "Search", description: "Search movies and shows by name.", robots: { index: false } };

type SearchParams = PageProps<"/search">["searchParams"];

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

async function SearchContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = parseQuery(first(params.q));
  const type = first(params.type);
  const filter: SearchFilter = isSearchFilter(type) ? type : "all";

  return (
    <>
      <SearchForm query={query} filter={filter} />
      {query ? (
        <>
          <SearchFilters query={query} active={filter} />
          {/* The key shows the placeholder again for each new search. */}
          <Suspense key={`${filter}:${query}`} fallback={<SearchResultsSkeleton />}>
            <SearchResults query={query} filter={filter} />
          </Suspense>
        </>
      ) : (
        <SearchPrompt />
      )}
    </>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    // A full screen tall from the start, so the footer doesn't jump when results arrive.
    <div className="container-page min-h-dvh pt-[calc(var(--nav-height)+30px)] xl:pt-[calc(var(--nav-height)+40px)]">
      <h1 className="mb-6 text-page font-bold">Search</h1>
      <div className="space-y-6 xl:space-y-8">
        {/* The search text isn't known while prerendering. */}
        <Suspense fallback={<SearchForm />}>
          <SearchContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
