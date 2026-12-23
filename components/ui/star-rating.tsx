import { Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatRating } from "@/lib/format";

interface StarRatingProps {
  /** 0 to 5. Rounded to the nearest half star for display. */
  value: number;
  className?: string;
}

const STARS = [0, 1, 2, 3, 4];

export function StarRating({ value, className }: StarRatingProps) {
  const rounded = Math.round(Math.min(5, Math.max(0, value)) * 2) / 2;

  return (
    <span
      role="img"
      aria-label={`${formatRating(value)} out of 5 stars`}
      className={cn("inline-flex gap-0.5 [--star:16px] 2xl:[--star:20px]", className)}
    >
      {STARS.map((index) => {
        const fill = Math.min(1, Math.max(0, rounded - index));
        return (
          <span key={index} data-fill={fill} className="relative size-(--star) shrink-0">
            <Star className="size-full fill-grey-60 stroke-none" aria-hidden />
            {fill > 0 && (
              <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className="size-(--star) max-w-none fill-red-45 stroke-none" aria-hidden />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
