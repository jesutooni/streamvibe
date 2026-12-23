"use client";

import Form from "next/form";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { PosterImage } from "@/components/media/poster-image";
import { SearchField } from "@/components/search/search-field";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { parseQuery } from "@/lib/params";
import { titleKey } from "@/lib/playback/progress";
import type { MediaSummary } from "@/lib/tmdb/types";
import { useSearch } from "@/lib/use-search";

const MAX_SUGGESTIONS = 6;

function Suggestion({ title, onSelect }: { title: MediaSummary; onSelect: () => void }) {
  return (
    <li>
      <Link
        href={`/${title.type}/${title.id}`}
        prefetch={false}
        onClick={onSelect}
        className="flex items-center gap-3 rounded-control p-2 transition-colors focus-visible:-outline-offset-2 hoverable:hover:bg-black-15"
      >
        <PosterImage path={title.posterPath} alt="" sizes="44px" className="h-15 w-11 shrink-0 rounded-[6px]" />
        <span className="min-w-0">
          <span className="block truncate font-medium">{title.title}</span>
          <span className="block text-sm text-grey-60">
            {title.type === "movie" ? "Movie" : "Show"}
            {title.releaseDate && ` · ${title.releaseDate.slice(0, 4)}`}
          </span>
        </span>
      </Link>
    </li>
  );
}

function SearchPanel({ onNavigate }: { onNavigate: () => void }) {
  const [text, setText] = useState("");
  const query = parseQuery(text);
  const { status, titles } = useSearch(query);
  const shown = titles.slice(0, MAX_SUGGESTIONS);

  const message = {
    idle: "",
    loading: "Searching",
    error: "Search isn't working right now. Try again in a minute.",
    done: shown.length === 0 ? `No movies or shows match "${query}".` : "",
  }[status];
  const announcement = status === "done" && shown.length > 0 ? `${shown.length} suggestions` : message;

  return (
    <>
      <Form
        action="/search"
        onSubmit={(event) => {
          if (query) onNavigate();
          else event.preventDefault();
        }}
      >
        <SearchField className="mt-5" autoFocus value={text} onChange={(event) => setText(event.target.value)} />
      </Form>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {status === "idle" && (
        <p className="mt-4 text-sm text-grey-60">Suggestions appear as you type. Press Enter for all results.</p>
      )}
      {(status === "error" || (status === "done" && shown.length === 0)) && (
        <p aria-hidden className="py-8 text-center text-body break-words text-grey-75">
          {message}
        </p>
      )}
      {status === "loading" && shown.length === 0 && (
        <div className="mt-3 space-y-2">
          {[1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-[76px]" />
          ))}
        </div>
      )}
      {shown.length > 0 && (
        <>
          {/* Older suggestions stay, dimmed, while new ones load. */}
          <ul aria-label="Suggestions" className={cn("mt-3 transition-opacity", status === "loading" && "opacity-60")}>
            {shown.map((title) => (
              <Suggestion key={titleKey(title)} title={title} onSelect={onNavigate} />
            ))}
          </ul>
          <Link
            href={`/search?q=${encodeURIComponent(query)}`}
            prefetch={false}
            onClick={onNavigate}
            className="mt-2 flex min-h-11 items-center justify-center rounded-control border border-black-15 bg-black-08 px-4 text-sm font-medium transition-colors hoverable:hover:bg-black-12"
          >
            <span className="truncate">See all results for &quot;{query}&quot;</span>
          </Link>
        </>
      )}
    </>
  );
}

interface SearchDialogProps {
  /** The button that opens it. */
  children: ReactNode;
  /** Also close whatever the dialog was opened from. */
  onNavigate?: () => void;
}

export function SearchDialog({ children, onNavigate }: SearchDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      {/* Fixed near the top, so it doesn't jump as results change its height. */}
      <DialogContent title="Search" className="top-4 max-w-2xl translate-y-0 md:top-[10dvh] md:max-h-[80dvh]">
        <SearchPanel
          onNavigate={() => {
            setOpen(false);
            onNavigate?.();
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
