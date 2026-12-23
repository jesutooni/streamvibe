import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface MessagePageProps {
  eyebrow?: string;
  title: string;
  children: ReactNode;
  /** Shown before the Home link. */
  action?: ReactNode;
}

/** Short centred page, used by the 404, error and demo pages. */
export function MessagePage({ eyebrow, title, children, action }: MessagePageProps) {
  return (
    <div className="container-page flex min-h-[70dvh] flex-col items-center justify-center pt-(--nav-height) text-center">
      {eyebrow && <p className="text-hero font-bold text-red-60">{eyebrow}</p>}
      <h1 className="text-page font-bold">{title}</h1>
      <div className="mt-3 mb-8 max-w-xl space-y-3 text-body text-grey-60">{children}</div>
      <div className="flex flex-wrap justify-center gap-3">
        {action}
        <Button asChild variant={action ? "secondary" : "primary"}>
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    </div>
  );
}
