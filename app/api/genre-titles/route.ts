import { MAX_ID, parseInteger } from "@/lib/params";
import { getGenreTitles, MAX_PAGE } from "@/lib/tmdb/queries";
import { isMediaType } from "@/lib/tmdb/types";

/** More titles for a genre page: `?type=movie&genre=28&page=2`. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const genre = parseInteger(searchParams.get("genre"), { max: MAX_ID });
  const page = parseInteger(searchParams.get("page"), { max: MAX_PAGE });
  if (!isMediaType(type) || !genre || !page) {
    return Response.json({ error: "Invalid type, genre or page" }, { status: 400 });
  }

  const result = await getGenreTitles(type, genre, "popular", page);
  if (!result.ok) return Response.json({ error: "Titles are unavailable" }, { status: 502 });
  return Response.json(result.data);
}
