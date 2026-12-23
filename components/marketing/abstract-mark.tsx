import { cn } from "@/lib/cn";

/**
 * The large glass play mark. The exported SVG blurs its background through
 * foreignObject, which browsers ignore in an image, so the blur is a masked
 * layer underneath instead.
 */
export function AbstractMark({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative size-[200px] xl:size-[300px] 2xl:size-[470px]", className)}>
      <div className="absolute inset-0 mask-[url(/brand/abstract-mark-mask.svg)] mask-contain mask-no-repeat backdrop-blur-[6px]" />
      {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG needs no optimisation */}
      <img src="/brand/abstract-mark.svg" alt="" width={300} height={300} className="relative size-full" />
    </div>
  );
}
