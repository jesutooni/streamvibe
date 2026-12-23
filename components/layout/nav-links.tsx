"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActiveLink, mainNav } from "@/config/nav";
import { cn } from "@/lib/cn";

interface NavLinksProps {
  layout: "pill" | "stack";
  onNavigate?: () => void;
}

const styles = {
  pill: {
    list: "flex items-center",
    link: "flex h-[45px] items-center rounded-control px-2.5 text-label text-grey-75 transition-colors 2xl:h-[55px] 2xl:px-3.5 hoverable:hover:text-white",
    active: "mx-1 bg-black-10 px-5 font-medium text-white first:ml-0 2xl:px-6",
  },
  stack: {
    list: "flex flex-col gap-2",
    link: "flex h-14 items-center rounded-control px-5 text-lg text-grey-75",
    active: "bg-black-15 font-medium text-white",
  },
};

export function NavLinksView({ layout, onNavigate, pathname }: NavLinksProps & { pathname: string | null }) {
  const style = styles[layout];
  return (
    <ul className={style.list}>
      {mainNav.map(({ label, href }) => {
        const active = pathname !== null && isActiveLink(href, pathname);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(style.link, active && style.active)}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function NavLinks(props: NavLinksProps) {
  return <NavLinksView {...props} pathname={usePathname()} />;
}
