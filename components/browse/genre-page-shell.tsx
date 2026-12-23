import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface GenrePageShellProps {
  title: string;
  description: string;
  back: { href: string; label: string };
  children: ReactNode;
}

export function GenrePageShell({ title, description, back, children }: GenrePageShellProps) {
  return (
    <div className="container-page pt-[calc(var(--nav-height)+30px)] xl:pt-[calc(var(--nav-height)+40px)]">
      <Link
        href={back.href}
        className="inline-flex min-h-11 items-center gap-2 rounded-control text-body text-grey-60 transition-colors hoverable:hover:text-white"
      >
        <ArrowLeft className="size-5" strokeWidth={1.5} aria-hidden />
        {back.label}
      </Link>
      <h1 className="mt-2 text-page font-bold">{title}</h1>
      <p className="mt-2 mb-(--heading-gap) text-body text-grey-60">{description}</p>
      {children}
    </div>
  );
}
