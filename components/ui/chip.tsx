import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Chip({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-black-15 bg-black-08 py-1 pr-2.5 pl-1.5 text-xs leading-[18px] font-medium whitespace-nowrap text-grey-60 2xl:text-base [&>svg]:size-[18px] [&>svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}
