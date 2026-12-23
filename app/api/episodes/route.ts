import { MAX_ID, parseInteger } from "@/lib/params";
import { getEpisodes } from "@/lib/tmdb/queries";

/** One season's episodes: `?show=66732&season=2`. Season 0 is specials. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const show = parseInteger(searchParams.get("show"), { max: MAX_ID });
  const season = parseInteger(searchParams.get("season"), { min: 0, max: 10_000 });
  if (show === null || season === null) {
    return Response.json({ error: "Invalid show or season" }, { status: 400 });
  }

  const result = await getEpisodes(show, season);
  if (!result.ok) {
    const status = result.reason === "not-found" ? 404 : 502;
    return Response.json({ error: "Episodes are unavailable" }, { status });
  }
  return Response.json(result.data);
}
