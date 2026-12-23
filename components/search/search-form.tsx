"use client";

import Form from "next/form";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { parseQuery } from "@/lib/params";
import type { SearchFilter } from "@/lib/tmdb/types";
import { SearchField } from "./search-field";

/** Works without JavaScript too: it is an ordinary form that opens `/search?q=`. */
export function SearchForm({ query = "", filter = "all" }: { query?: string; filter?: SearchFilter }) {
  const [text, setText] = useState(query);
  const [shownQuery, setShownQuery] = useState(query);
  // Follow the address when it changes, such as with the Back button.
  if (query !== shownQuery) {
    setShownQuery(query);
    setText(query);
  }

  return (
    <Form
      action="/search"
      role="search"
      className="flex max-w-3xl gap-3"
      onSubmit={(event) => {
        if (!parseQuery(text)) event.preventDefault();
      }}
    >
      <SearchField className="min-w-0 flex-1" value={text} onChange={(event) => setText(event.target.value)} />
      {filter !== "all" && <input type="hidden" name="type" value={filter} />}
      <Button type="submit" className="h-14 2xl:h-14">
        Search
      </Button>
    </Form>
  );
}
