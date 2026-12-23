import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Chip({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-black-15 bg-black-08 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-grey-60 2xl:text-base [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}
