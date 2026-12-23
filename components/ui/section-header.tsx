import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionHeaderProps {
  title: string;
  /** Pass a node to shorten copy on mobile. */
  description?: ReactNode;
  action?: ReactNode;
  as?: "h1" | "h2" | "h3";
  /** `page` is the larger heading size. */
  size?: "section" | "page";
  id?: string;
  className?: string;
}

export function SectionHeader({
  title,
  description,
  action,
  as: Heading = "h2",
  size = "section",
  id,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5 md:flex-row md:justify-between md:gap-10 xl:gap-20",
        description ? "md:items-end" : "md:items-center",
        className,
      )}
    >
      <div className="max-w-[1120px]">
        <Heading id={id} className={cn("font-bold", size === "page" ? "text-page" : "text-section")}>
          {title}
        </Heading>
        {description && <p className="mt-2 text-body text-grey-60 2xl:mt-3.5">{description}</p>}
      </div>
      {action}
    </div>
  );
}
