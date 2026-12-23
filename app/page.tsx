import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PlayIcon } from "@/components/icons";

/** Placeholder. Phase 2 builds the real Home page. */
export default function HomePage() {
  return (
    <div className="container-page flex min-h-[80dvh] flex-col items-center justify-center pt-(--nav-height) text-center">
      <h1 className="text-hero font-bold">The Best Streaming Experience</h1>
      <p className="mt-3 mb-8 text-body text-grey-60">The Home page arrives in Phase 2.</p>
      <Button size="hero" asChild>
        <Link href="/browse">
          <PlayIcon />
          Start Watching Now
        </Link>
      </Button>
    </div>
  );
}
