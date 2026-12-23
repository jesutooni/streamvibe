"use client";

import { MessagePage } from "@/components/layout/message-page";
import { Button } from "@/components/ui/button";

/** Shown inside the normal layout when a page crashes. Failed TMDB requests are handled where they happen. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <MessagePage title="Something went wrong" action={<Button onClick={() => retry()}>Try Again</Button>}>
      <p role="alert">This page ran into a problem. Trying again often fixes it.</p>
    </MessagePage>
  );
}
