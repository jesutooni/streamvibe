"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

/** Downloads the player only on the Watch page. It can't run on the server. */
export const PlayerLoader = dynamic(() => import("./player").then(({ Player }) => Player), {
  ssr: false,
  loading: () => (
    <div role="status">
      <Skeleton className="aspect-video w-full rounded-panel" />
      <span className="sr-only">Loading player</span>
    </div>
  ),
});
