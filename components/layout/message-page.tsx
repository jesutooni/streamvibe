import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface MessagePageProps {
  eyebrow?: string;
  title: string;
  children: ReactNode;
}

/** Short centred page, used by the 404 and demo notices. */
export function MessagePage({ eyebrow, title, children }: MessagePageProps) {
  return (
    <div className="container-page flex min-h-[70dvh] flex-col items-center justify-center pt-(--nav-height) text-center">
      {eyebrow && <p className="text-hero font-bold text-red-60">{eyebrow}</p>}
      <h1 className="text-page font-bold">{title}</h1>
      <div className="mt-3 mb-8 max-w-xl space-y-3 text-body text-grey-60">{children}</div>
      <Button asChild>
        <Link href="/">Back to Home</Link>
      </Button>
    </div>
  );
}
