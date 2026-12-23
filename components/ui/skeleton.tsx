import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Decorative. Announce loading on the surrounding region with aria-busy. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded-control bg-black-15", className)}
      {...props}
    />
  );
}
