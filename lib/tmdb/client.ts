import "server-only";
import { createLimiter } from "@/lib/concurrency";
import { type Result, success } from "@/lib/result";

const BASE_URL = "https://api.themoviedb.org/3";
const TIMEOUT_MS = 8_000;
const MAX_RETRY_WAIT_SECONDS = 3;

// Browse needs around a hundred requests when nothing is cached.
const limited = createLimiter(12);

export function hasTmdbToken() {
  return Boolean(process.env.TMDB_ACCESS_TOKEN);
}

function request(url: URL) {
  return limited(() =>
    fetch(url, {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }),
  );
}

function retryDelay(response: Response) {
  const seconds = Number(response.headers.get("retry-after") ?? 1);
  return Math.min(Number.isFinite(seconds) ? seconds : 1, MAX_RETRY_WAIT_SECONDS) * 1000;
}

/** Calls TMDB. Waits and retries once if rate limited. Never throws. */
export async function tmdb<T>(
  path: string,
  params: Record<string, string | number> = {},
): Promise<Result<T>> {
  const url = new URL(BASE_URL + path);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));

  try {
    let response = await request(url);
    if (response.status === 429) {
      await new Promise((resolve) => setTimeout(resolve, retryDelay(response)));
      response = await request(url);
    }

    if (response.ok) return success((await response.json()) as T);
    if (response.status === 404) return { ok: false, reason: "not-found" };
    if (response.status === 429) return { ok: false, reason: "rate-limited" };
    console.error(`TMDB ${path} responded with ${response.status}`);
  } catch (error) {
    console.error(`TMDB ${path} failed:`, error instanceof Error ? error.message : error);
  }
  return { ok: false, reason: "unavailable" };
}
