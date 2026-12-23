import { getGenreTitles, MAX_PAGE } from "@/lib/tmdb/queries";
import { isMediaType } from "@/lib/tmdb/types";

function positiveInteger(value: string | null, max: number) {
  if (!value || !/^\d+$/.test(value)) return null;
  const number = Number(value);
  return number >= 1 && number <= max ? number : null;
}

/** More titles for a genre page: `?type=movie&genre=28&page=2`. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const genre = positiveInteger(searchParams.get("genre"), 1_000_000);
  const page = positiveInteger(searchParams.get("page"), MAX_PAGE);
  if (!isMediaType(type) || !genre || !page) {
    return Response.json({ error: "Invalid type, genre or page" }, { status: 400 });
  }

  const result = await getGenreTitles(type, genre, "popular", page);
  if (!result.ok) return Response.json({ error: "Titles are unavailable" }, { status: 502 });
  return Response.json(result.data);
}
