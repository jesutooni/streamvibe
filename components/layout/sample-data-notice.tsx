import { hasTmdbToken } from "@/lib/tmdb/client";

/** Development only. Explains why every title looks made up. */
export function SampleDataNotice() {
  if (process.env.NODE_ENV === "production" || hasTmdbToken()) return null;
  return (
    <p className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full border border-black-20 bg-black-06 px-4 py-2 text-xs whitespace-nowrap text-grey-75">
      Sample data. Set TMDB_ACCESS_TOKEN in .env.local.
    </p>
  );
}
