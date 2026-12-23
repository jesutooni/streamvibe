import { StarRating } from "@/components/ui/star-rating";
import { formatRating } from "@/lib/format";

/** `value` is out of 5. */
export function RatingBox({ name, value }: { name: string; value: number | null }) {
  return (
    <div className="rounded-control border border-black-15 bg-black-08 p-3 2xl:p-4">
      <p className="text-body font-semibold">{name}</p>
      {value === null ? (
        <p className="text-label text-grey-60">Not rated yet</p>
      ) : (
        <p className="flex items-center gap-1 text-label font-medium">
          <StarRating value={value} className="[--star:16px] lg:max-xl:[--star:13px] 2xl:[--star:22px]" />
          <span aria-hidden>{formatRating(value)}</span>
        </p>
      )}
    </div>
  );
}
