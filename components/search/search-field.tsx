import { Search } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { MAX_QUERY_LENGTH } from "@/lib/params";

export function SearchField({ className, ...props }: ComponentProps<"input">) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-grey-60" aria-hidden />
      <input
        type="search"
        name="q"
        aria-label="Search movies and shows"
        placeholder="Search movies and shows"
        autoComplete="off"
        enterKeyHint="search"
        maxLength={MAX_QUERY_LENGTH}
        className="h-14 w-full rounded-control border border-black-15 bg-black-06 pr-4 pl-12 text-base text-white placeholder:text-grey-60"
        {...props}
      />
    </div>
  );
}
