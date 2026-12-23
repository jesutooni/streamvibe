import { parseInteger, parseQuery } from "@/lib/params";
import { MAX_PAGE, searchTitles } from "@/lib/tmdb/queries";
import { isSearchFilter } from "@/lib/tmdb/types";

/** `?q=dune&type=movie&page=2`. `type` is all, movie or show. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = parseQuery(searchParams.get("q"));
  const filter = searchParams.get("type") ?? "all";
  const page = parseInteger(searchParams.get("page") ?? "1", { max: MAX_PAGE });
  if (!query || !isSearchFilter(filter) || !page) {
    return Response.json({ error: "Invalid search, type or page" }, { status: 400 });
  }

  const result = await searchTitles(query, filter, page);
  if (!result.ok) return Response.json({ error: "Search is unavailable" }, { status: 502 });
  return Response.json(result.data);
}
