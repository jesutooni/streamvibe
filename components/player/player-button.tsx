import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

interface PlayerButtonProps extends Omit<ComponentProps<"button">, "aria-label"> {
  label: string;
  /** Shown in the tooltip. */
  shortcut?: string;
}

export function PlayerButton({ label, shortcut, className, ...props }: PlayerButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={shortcut ? `${label} (${shortcut})` : label}
      className={cn(
        "relative inline-flex size-11 shrink-0 items-center justify-center rounded-control text-white transition-colors [&_svg]:size-6",
        "hoverable:hover:bg-white/15 focus-visible:-outline-offset-2",
        className,
      )}
      {...props}
    />
  );
}
