# Architecture notes

How StreamVibe is put together, and why.

## Overview

```
app/          pages, API routes, metadata files
components/   ui/ holds primitives, the rest are grouped by feature
lib/tmdb/     API client, types, mappers, sample data (server only)
lib/playback/ HLS, keyboard shortcuts, watch progress
stores/       browser state
config/       navigation, plans, FAQs, demo films
e2e/, tests/  browser tests and unit tests
design/       reference screenshots
```

Pages are server components. Client components are used only where something is interactive: carousels, dialogs, tabs, forms, the player, and anything that reads browser state.

## Data

**The TMDB token stays on the server.** Everything that calls TMDB imports `server-only`, so using it from a client component fails the build. The three features that need data after the page has loaded (search, "Load more" and season episodes) call this site's own API routes, which check their input first.

**Failures are values.** The TMDB client never throws. It returns a `Result`, and each row or panel decides what to show. One failed request leaves the rest of the page working. The client also limits parallel requests, sets a timeout, and waits and retries once when rate limited.

**Results are mapped at the edge.** `mappers.ts` turns TMDB's responses into the app's own types, so no component depends on TMDB's field names.

**Caching.** Data functions use Next.js `use cache`. Lists are kept for hours and details for about a day. Failures use a separate one-minute profile, so a brief outage isn't cached for a day.

**No token?** The app runs on a small set of made-up titles in `fixtures.ts`. The browser tests use these too, so they need no network.

## Rendering

- Popular titles and every genre are built ahead of time. Other titles are built on their first visit.
- Movie, show, genre and watch pages finish before responding, so an unknown address returns a real 404 status.
- Search reads its query from the address inside a `Suspense` boundary, so the page frame is sent at once and results stream in. It also works without JavaScript.

## Images

TMDB already serves each image in several sizes. A custom `next/image` loader picks the right one and loads it directly from TMDB, so the host's image quota isn't used.

## Playback

TMDB has details but no films. Every title plays an openly licensed film, and the page says so.

- `use-hls.ts` uses the browser's own HLS support in Safari and `hls.js` elsewhere. `hls.js` is downloaded only on watch pages.
- Next.js can keep a page alive after you leave it, so the player pauses and saves when it is hidden, not only when it is removed.
- Progress is saved every few seconds and on leaving. At 95% a title counts as finished.

## Browser state

There are no accounts. One Zustand store, saved in `localStorage`, holds the watchlist, likes, progress, reviews and chosen plan.

- It loads after React takes over the page, so the first render always matches the server.
- Saved data is checked field by field. Damaged entries are dropped and good ones kept.
- If storage is blocked or full, the app still works but won't remember.

## Accessibility

The target is WCAG 2.2 AA. Browser tests scan the pages with axe at mobile and desktop widths, including open dialogs and form errors. Radix handles focus in dialogs, tabs and menus. Everything works by keyboard, and motion is removed when the system asks for that.

Two choices differ from the design for this reason: the button hover colour darkens instead of lightening, because white text on the lighter red is hard to read, and footer links have more space on touch screens.

## Deliberate limits

- **No payments.** Choosing a plan saves the choice in the browser. There are no card fields.
- **The support form sends nothing.** It is checked in the browser, then cleared, and the page says so.
- **Reviews are local.** They are shown as plain text and only to the person who wrote them.
