const SIZES = {
  poster: [92, 154, 185, 342, 500, 780],
  backdrop: [300, 780, 1280],
  still: [92, 185, 300],
  profile: [45, 185],
} as const;

export type TmdbImageKind = keyof typeof SIZES;

const PREFIX = "/tmdb/";

/**
 * Builds a virtual `src` for next/image. The loader below turns it into a real
 * TMDB URL at the best size for the requested width.
 */
export function tmdbImage(kind: TmdbImageKind, path: string) {
  return `${PREFIX}${kind}${path}`;
}

/**
 * next/image custom loader. Images load straight from TMDB's CDN, so they
 * don't use the host's image optimisation quota.
 */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (!src.startsWith(PREFIX)) return src;

  const [kind, ...file] = src.slice(PREFIX.length).split("/");
  const sizes: readonly number[] | undefined = SIZES[kind as TmdbImageKind];
  if (!sizes) return src;

  const size = sizes.find((candidate) => candidate >= width) ?? sizes[sizes.length - 1];
  return `https://image.tmdb.org/t/p/w${size}/${file.join("/")}`;
}
