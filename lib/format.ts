export function formatRuntime(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}min`;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}min`;
}

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatCount(value: number) {
  return compact.format(value);
}

/** Formats a TMDB `YYYY-MM-DD` date without shifting it across time zones. */
export function formatReleaseDate(isoDate: string, month: "long" | "short" = "long") {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month,
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatSeasons(count: number) {
  return `${count} ${count === 1 ? "Season" : "Seasons"}`;
}

const wholeNumber = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** Naira, without kobo: ₦1,200. */
export function formatPrice(amount: number) {
  return `₦${wholeNumber.format(amount)}`;
}

/** One decimal at most: 4, 4.3. */
export function formatRating(value: number) {
  return String(Math.round(value * 10) / 10);
}

/** Cuts long text at a word. Returns null when it already fits. */
export function excerpt(text: string, limit: number) {
  if (text.length <= limit) return null;
  const cut = text.slice(0, limit + 1);
  const end = cut.search(/\s\S*$/);
  return `${cut.slice(0, end > 0 ? end : limit).replace(/[\s,.;:]+$/, "")}…`;
}

/** Player time: 1:05, 1:02:03. */
export function formatTime(seconds: number) {
  const whole = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const twoDigits = (value: number) => String(value).padStart(2, "0");
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const rest = twoDigits(whole % 60);
  return hours > 0 ? `${hours}:${twoDigits(minutes)}:${rest}` : `${minutes}:${rest}`;
}
