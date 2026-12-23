"use client";

import { Clapperboard } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { tmdbImage } from "@/lib/tmdb/image";

interface PosterImageProps {
  path: string | null;
  /** Leave empty when the title is already visible next to the image. */
  alt: string;
  sizes: string;
  eager?: boolean;
  className?: string;
}

/** Fills its box, which must set an aspect ratio. Falls back to an icon tile. */
export function PosterImage({ path, alt, sizes, eager, className }: PosterImageProps) {
  const [failedPath, setFailedPath] = useState<string | null>(null);
  const showImage = path !== null && path !== failedPath;

  return (
    <div className={cn("relative overflow-hidden rounded-poster bg-black-15", className)}>
      {showImage ? (
        <Image
          fill
          src={tmdbImage("poster", path)}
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
          <Clapperboard className="size-1/4" aria-hidden />
        </div>
      )}
    </div>
  );
}
