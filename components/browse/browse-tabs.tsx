"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { cn } from "@/lib/cn";

type Tab = "movies" | "shows";

const tabs: { value: Tab; label: string; href: string }[] = [
  { value: "movies", label: "Movies", href: "/browse" },
  { value: "shows", label: "Shows", href: "/browse?tab=shows" },
];

/**
 * Mobile switch between the two sections. These are links, because the choice
 * lives in the URL and desktop shows both sections at once. MediaSection reads
 * `data-active-tab` in CSS.
 */
export function BrowseTabsView({ active }: { active: Tab }) {
  return (
    <nav
      aria-label="Movies or shows"
      data-active-tab={active}
      className="flex h-[61px] rounded-control border border-black-15 bg-black-06 p-[7px] md:hidden"
    >
      {tabs.map(({ value, label, href }) => (
        <Link
          key={value}
          href={href}
          replace
          scroll={false}
          aria-current={value === active ? "true" : undefined}
          className={cn(
            "flex flex-1 items-center justify-center rounded-[6px] text-label font-medium text-grey-60 transition-colors",
            value === active && "bg-black-12 text-white",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function BrowseTabs() {
  const active: Tab = useSearchParams().get("tab") === "shows" ? "shows" : "movies";

  // A link such as /browse?tab=shows#show-new points into a section that was
  // hidden when the browser first tried to scroll to it.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, [active]);

  return <BrowseTabsView active={active} />;
}
