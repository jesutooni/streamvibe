export type FailureReason = "not-found" | "rate-limited" | "unavailable";

/**
 * Expected failures are returned, not thrown. Errors thrown inside a
 * `use cache` function lose their type and message in production.
 */
export type Result<T> = { ok: true; data: T } | { ok: false; reason: FailureReason };

export function success<T>(data: T): Result<T> {
  return { ok: true, data };
}
