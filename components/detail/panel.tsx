import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn("min-w-0 rounded-panel border border-black-15 bg-black-10 p-6 xl:p-10 2xl:p-[50px]", className)}
      {...props}
    />
  );
}

export function PanelTitle({ children, id }: { children: ReactNode; id: string }) {
  return (
    <h2 id={id} className="text-body font-medium text-grey-60">
      {children}
    </h2>
  );
}

/** Small bordered label, such as a language or an episode length. */
export const tagStyle =
  "inline-flex items-center gap-1 rounded-control border border-black-15 bg-black-08 px-3 py-1.5 text-label font-medium whitespace-nowrap";
