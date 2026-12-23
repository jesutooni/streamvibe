import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="StreamVibe home" className={cn("inline-block w-fit rounded-control", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG needs no optimisation */}
      <img
        src="/brand/logo.svg"
        alt=""
        width={166}
        height={50}
        className="h-[35px] w-[116px] lg:h-[50px] lg:w-[166px] 2xl:h-[60px] 2xl:w-[199px]"
      />
    </Link>
  );
}
