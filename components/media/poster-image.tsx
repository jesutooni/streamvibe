"use client";

import { Clapperboard, UserRound } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { tmdbImage, type TmdbImageKind } from "@/lib/tmdb/image";

interface PosterImageProps {
  path: string | null;
  /** Leave empty when the title is already visible next to the image. */
  alt: string;
  sizes: string;
  eager?: boolean;
  kind?: TmdbImageKind;
  className?: string;
}

/** Fills its box, which must set an aspect ratio. Falls back to an icon tile. */
export function PosterImage({ path, alt, sizes, eager, kind = "poster", className }: PosterImageProps) {
  const [failedPath, setFailedPath] = useState<string | null>(null);
  const Fallback = kind === "profile" ? UserRound : Clapperboard;
  const showImage = path !== null && path !== failedPath;

  return (
    <div className={cn("relative overflow-hidden rounded-poster bg-black-15", className)}>
      {showImage ? (
        <Image
          fill
          src={tmdbImage(kind, path)}
          alt={alt}
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          className="object-cover"
          onError={() => setFailedPath(path)}
        />
      ) : (
        <div
          role={alt ? "img" : undefined}
          aria-label={alt || undefined}
          className="flex size-full items-center justify-center text-black-30"
        >
          <Fallback className={kind === "profile" ? "size-1/2" : "size-1/4"} aria-hidden />
        </div>
      )}
    </div>
  );
}
