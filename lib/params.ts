/** Reads a whole number from a URL. Returns null for anything else or out of range. */
export function parseInteger(value: string | null | undefined, { min = 1, max }: { min?: number; max: number }) {
  if (!value || !/^\d{1,10}$/.test(value)) return null;
  const number = Number(value);
  return number >= min && number <= max ? number : null;
}

/** Larger than any TMDB id, and within its 32-bit limit. */
export const MAX_ID = 2_147_483_647;

export const MAX_QUERY_LENGTH = 100;

/** Tidies a search term. Returns an empty string when there is nothing to look for. */
export function parseQuery(value: string | null | undefined) {
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH).trim();
}
