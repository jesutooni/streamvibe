"use client";

import { Button } from "@/components/ui/button";
import "./globals.css";

/** Last resort, when the layout itself crashes. It replaces the whole document, navbar included. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <title>Something went wrong | StreamVibe</title>
        <main className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
          <h1 className="text-page font-bold">Something went wrong</h1>
          <p role="alert" className="mt-3 mb-8 text-body text-grey-60">
            StreamVibe ran into a problem. Trying again often fixes it.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => retry()}>Try Again</Button>
            <Button asChild variant="secondary">
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load, since the app has crashed */}
              <a href="/">Back to Home</a>
            </Button>
          </div>
        </main>
      </body>
    </html>
  );
}
