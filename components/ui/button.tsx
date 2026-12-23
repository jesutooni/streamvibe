import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const variants = {
  primary: "bg-red-45 text-white hoverable:hover:bg-primary-hover",
  secondary: "border border-black-15 bg-black-08 text-white hoverable:hover:bg-black-12",
};

const sizes = {
  default: "h-[49px] px-5 2xl:h-[63px] 2xl:px-6",
  hero: "h-[52px] gap-1 px-5 2xl:h-16 2xl:px-6 [&_svg]:size-6 2xl:[&_svg]:size-7",
};

interface ButtonProps extends ComponentProps<"button"> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  /** Render the child element (usually a Link) with button styles. */
  asChild?: boolean;
}

export function Button({
  variant = "primary",
  size = "default",
  asChild,
  className,
  type,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot.Root : "button";
  return (
    <Component
      type={asChild ? undefined : (type ?? "button")}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-control text-label font-medium whitespace-nowrap transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}

interface IconButtonProps extends Omit<ComponentProps<"button">, "aria-label" | "aria-pressed"> {
  label: string;
  /** Set for toggles such as watchlist and like. */
  pressed?: boolean;
}

export function IconButton({ label, pressed, className, type = "button", ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      aria-pressed={pressed}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-control border border-black-15 bg-black-10 text-white transition-colors 2xl:size-14",
        "hoverable:hover:bg-black-15 aria-pressed:text-red-60",
        "disabled:cursor-not-allowed disabled:text-black-30 hoverable:disabled:hover:bg-black-10",
        "[&_svg]:size-6 2xl:[&_svg]:size-7",
        className,
      )}
      {...props}
    />
  );
}
