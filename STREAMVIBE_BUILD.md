# StreamVibe: build instructions for Claude Code

Build a responsive streaming-service website from an existing design. It uses real movie and show data, a working video player, and a subscriptions page that is UI only. It is a frontend engineering portfolio piece, so code quality, fidelity and polish matter more than feature count.

## 0. How to work

**Sources, in order of authority**
1. Screenshots the user provides: layout, copy, visual detail.
2. This file: tokens, measurements, behaviour, scope. It wins on behaviour and scope, and on colour values.
3. Your judgement, in the same visual style, for anything neither covers.

**Rules**
- Work through the phases in section 11 in order. After each phase, run lint, typecheck and build, compare against the screenshots, then stop and summarise.
- If a page has no screenshot yet, ask for it before building that page. Keep going on anything that doesn't depend on it.
- Look at the actual image before coding a page. Most of the user's screenshots show the **1440px layout**, scaled down, so take sizes from section 3 rather than measuring pixels in the image.
- Don't paste or commit API keys. Don't add features listed as out of scope.
- If the repo already has code, follow its conventions and tell the user about conflicts before replacing anything.

**Ask the user to place these files**
| Path | What |
|---|---|
| `design/` | Page screenshots, named by page and width, e.g. `home-1440.png`, `home-390.png` |
| `public/brand/logo.svg` | Logo, exported from the Figma file's Guide page, Assets section |
| `public/brand/abstract-mark.svg` | Large grey play mark used in the Home hero, same section |

If the SVGs are missing, use a clearly named placeholder component. Don't redraw the logo.

## 1. Scope

**In scope**
- Pages: Home, Movies & Shows, movie detail, show detail, Watch, Search, Support, Subscriptions, 404
- Real metadata and images from TMDB
- Custom video player that plays openly licensed films
- Official trailers through YouTube embeds
- Watchlist, likes, watch progress, reviews and selected plan, saved in the browser

**Out of scope**
- Accounts, login, backend database
- Payments of any kind: no Stripe or Paystack, no simulated checkout, no card fields
- Any "free movie" embed service (vidsrc and similar). They stream pirated content. Never use them.

## 2. Stack

- Next.js (latest stable, App Router), TypeScript in strict mode, Tailwind CSS
- `next/font/google` for Manrope
- Zustand with `persist` for browser state
- `hls.js` for playback, with native HLS on Safari, and custom-built controls
- Radix UI or equivalent headless primitives for dialog, accordion, tabs and dropdown
- Embla Carousel, or CSS scroll-snap with a small hook
- `lucide-react` for icons
- Vitest and Testing Library, plus Playwright for a few end-to-end checks

Check current docs for installed versions instead of relying on memory, especially for Next.js caching, async `params`, and Tailwind's theme syntax.

## 3. Design system

### 3.1 Colours (exact, from the style guide)

| Token | Hex | | Token | Hex |
|---|---|---|---|---|
| `red-45` | `#E50000` | | `black-06` | `#0F0F0F` |
| `red-50` | `#FF0000` | | `black-08` | `#141414` |
| `red-55` | `#FF1A1A` | | `black-10` | `#1A1A1A` |
| `red-60` | `#FF3333` | | `black-12` | `#1F1F1F` |
| `red-80` | `#FF9999` | | `black-15` | `#262626` |
| `red-90` | `#FFCCCC` | | `black-20` | `#333333` |
| `red-95` | `#FFE5E5` | | `black-25` | `#404040` |
| `red-99` | `#FFFAFA` | | `black-30` | `#4D4D4D` |
| `grey-60` | `#999999` | | `grey-90` | `#E4E4E7` |
| `grey-65` | `#A6A6A6` | | `grey-95` | `#F1F1F3` |
| `grey-70` | `#B3B3B3` | | `grey-97` | `#F7F7F8` |
| `grey-75` | `#BFBFBF` | | `grey-99` | `#FCFCFD` |

Plus white `#FFFFFF` and black `#000000`. Red may look slightly different in screenshots because of screen colour profiles. Use these values.

**Roles** (inferred from the screenshots, so adjust if a screenshot clearly disagrees)

| Role | Token |
|---|---|
| Page background | `black-08` |
| Raised cards and panels | `black-10` |
| Inset areas: nav pill, carousel control box, inputs, table header, season rows, review cards | `black-06` |
| Borders and dividers | `black-15` |
| Active nav item, small icon buttons | `black-10` |
| Primary button, badges, active indicator, stars | `red-45` |
| Primary button hover | `red-55` |
| Headings | white |
| Body and secondary text | `grey-60` |
| Empty indicators | `black-20` |

### 3.2 Typography

Manrope, weights 400, 500, 600 and 700, line height 1.5. The style guide confirms the font and weights. The sizes below are derived from text-box heights, and the weights per element are read from screenshots.

| Style | 1920 | 1440 | 390 | Weight |
|---|---|---|---|---|
| Home hero title | 58 | 48 | 28 | 700 |
| Large page heading (Support title, "Compare our plans", CTA title at 1920) | 48 | 38 | 24 | 700 |
| Section heading | 38 | 28 to 30 | 20 to 24 | 700 |
| Card title, plan name | 24 | 20 | 18 | 600 |
| FAQ question | 22 | 18 to 20 | 18 | 500 |
| Small heading, footer column | 20 | 18 | 16 | 600 |
| Body, nav, button | 18 | 14 to 16 | 14 | 400 to 500 |

At 1440, body paragraphs are 16 and nav and button labels are 14. The CTA title and "Choose the plan" heading are 28 at 1440.

### 3.3 Layout

| | 1920 | 1440 | 390 |
|---|---|---|---|
| Content width | 1596 | 1280 | 358 |
| Side gutter | 162 | 80 | 16 |
| Gap between page sections | 150 | 120 | 80 |
| Gap after the Home hero | 200 | 150 | 100 |
| Heading block to content | 80 | 60 | 40 |
| Navbar height | 120 | 98 | 102 |

- Nothing was designed between 390 and 1440. Interpolate with these breakpoints: mobile below 768, tablet 768 to 1023 (2 to 3 columns, 40px gutter, hamburger nav), small desktop 1024 to 1439 (desktop layout, 56px gutter), then 1440 and 1920.
- Use fluid sizing (`clamp`) where it gives a clean result. Cap content at 1596 on wider screens.
- Corner radius isn't documented. Start with 12 for panels and cards, 10 for posters and thumbnails, 8 for buttons, inputs and chips, full for pills, then match the screenshots.

## 4. Shared components

The Figma file has no reusable components, so define a clean set. Dimensions are width x height in px.

**Navbar.** Logo left, pill nav centred, search and bell icons right. It overlays the Home hero.
- Logo: 199x60 at 1920, 166x50 at 1440, 116x35 on mobile
- Pill: 75 high with 10 padding at 1920, 61 high with 8 padding at 1440. Active item is a filled button 55 / 45 high.
- Icons: 34 at 1920, 24 at 1440
- Mobile: logo plus a 48x48 menu button. The menu wasn't designed: make it a full-height sheet with the nav links and search.
- The bell opens a small popover listing a few recent TMDB releases.

**Button.** Primary (red), secondary (`black-08` or `black-06` with border), icon.
- Height 63 / 49 / 49, horizontal padding 24 / 20 / 20
- Hero buttons with an icon: height 64 / 52 / 52, icon 28 / 24 / 24

**SectionHeader.** Title, optional paragraph, optional right-hand slot for carousel controls or a button. Stacks on mobile.

**CarouselControls.** Inset box holding previous button, page indicators, next button.
- 1920: box 257x88, buttons 56, indicators 4 high (active 23 wide, others 16, gap 3)
- 1440: box 205x68, buttons 44
- Mobile: no buttons. Swipe, with a centred 79x5 progress track and 20px red thumb under the row.
- Indicators must reflect real scroll position. Disable a button at its end of the track.

**GenreCard.** 2x2 poster grid fading into the card, then label and arrow.
- 295x342 / 240x282 / 178x201, padding 30 / 24 / 20, poster gap 5
- The "Top 10 In" variant adds a red badge above the label: 352x378 / 285x317 / 232x268

**MediaCard.** Poster with a meta row underneath. The whole card is one link.

| Variant | 1920 | 1440 | 390 | Meta row |
|---|---|---|---|---|
| Trending / new movie | 284x377 | 224x308 | 182x259 | Duration and votes, or "Released at {date}" |
| Trending / new show | 359x444 | match screenshot | match screenshot | Duration and season count |
| Must-watch | 360x500 | match screenshot | 231x303 | Duration, stars and vote count |

Card padding is 20 / 20 / 12.

**DeviceCard.** Icon tile, title, paragraph, with a faint red glow from the top right corner.
- 512x283 / 413x230 / 361x175, padding 50 at 1920 and 24 on mobile, icon tile 72 at 1920 and 44 on mobile

**FaqItem.** Number tile, question, plus/minus icon, with a gradient divider that fades to red in the middle (check the screenshot). Two columns of 758 / 620, one column on mobile. The first item is open by default.

**PlanCard.** 512x425 / 413x345 / 358x275, padding 50 / 40 / 24. Two equal buttons with a gap of 20 / 12 / 12.

**CtaBanner.** Dimmed poster wall with a red gradient, title and paragraph left, button right. 1596x313 / 1280x236 / 358x344. Centred and stacked on mobile.

**Footer.** Six columns (Home, Movies, Shows, Support, Subscription, Connect With Us), then a divider and a legal row. Social buttons 56 / 44 / 44. Two columns on mobile.

**Also needed:** `Chip`, `StarRating` (supports halves), `Tabs`, `Accordion`, `Dialog`, `Toast`, `Skeleton`, `ErrorState`, `EmptyState`, `PosterImage` (with fallback for missing images).

## 5. Pages

### Home `/`
1. Hero: wall of posters (4 rows of 9) with top and bottom fades, the abstract mark centred (470 / 300 / 200), title, paragraph, "Start Watching Now" linking to `/browse`
2. Categories carousel
3. Devices: 6 cards, 3x2, one column on mobile
4. FAQ: 8 items, 4 per column, with an "Ask a Question" button linking to `/support`
5. Plans with Monthly/Yearly tabs, sharing the component and state used on `/subscriptions`
6. CTA banner

### Movies & Shows `/browse`
1. Hero carousel of trending titles: 1594x835 / 1280x709 / 358x468. Backdrop, title, overview, actions, previous/next, indicators. Pause auto-advance on hover, focus and reduced motion.
2. "Movies" bordered section, its red label sitting on the top border: Our Genres, Popular Top 10 In Genres, Trending Now, New Releases, Must-Watch Movies
3. "Shows" bordered section: Our Genres, Popular Top 10 In Genres, Trending Shows Now, New Released Shows, Must-Watch Shows
4. On mobile, the two sections become Movies / Shows tabs (358x61). Keep the active tab in the URL (`?tab=shows`).
5. Genre cards link to `/browse/[type]/[genre]`, a paginated or infinite grid. That page wasn't designed, so reuse MediaCard.

### Movie detail `/movie/[id]`
- Hero: backdrop, title, overview, actions
- Two columns: main 1057 with a 519 sidebar at 1920, about 850 with a 416 sidebar at 1440, gap 20. One column on mobile, with the sidebar info between Description and Cast.
- Main: Description, Cast carousel, Reviews (two cards per view, one on mobile)
- Sidebar: Released Year, Available Languages, Ratings, Genres, Director, Music

### Show detail `/show/[id]`
Same as movie detail, with **Seasons and Episodes** first in the main column.
- Season accordion: collapsed row 100 / 84 / 76 high
- Episode row: number, 172x118 thumbnail with play icon, title, duration chip, overview. Stacked on mobile.
- Load a season's episodes when it is first opened. Season 1 is open by default. Put Specials (season 0) last.
- "Director" becomes "Created by" for shows.

### Watch `/watch/movie/[id]` and `/watch/show/[id]/[season]/[episode]`
See section 7.

### Search `/search?q=`
Not designed. The navbar icon opens a search dialog with debounced results. Enter goes to a full results grid with All / Movies / Shows filters. Handle empty and no-result states.

### Support `/support`
- Left: title, paragraph and poster collage (533 wide at 1920). Right: form (976 wide). Stacked on mobile.
- Fields: first and last name, email, phone with country code selector, message, terms checkbox, send button
- Validate inline with accessible errors. On submit, show a success message that says plainly it's a demo and nothing was sent. Don't store or transmit the values.
- FAQ section and CTA banner below

### Subscriptions `/subscriptions`
- Three plan cards with Monthly/Yearly tabs, then the comparison table
- Table on mobile: tabs for Basic / Standard / Premium showing one plan at a time

| | Basic | Standard | Premium |
|---|---|---|---|
| Monthly | $9.99 | $12.99 | $14.99 |

- Yearly prices aren't in the supplied screenshots. Use 10x monthly ($99.90, $129.90, $149.90) as a constant, unless a screenshot shows otherwise.
- "Choose Plan" and "Start Free Trial" open a confirmation dialog with the plan, billing period and the line "Demo only. You won't be charged." Confirming saves the choice, shows a toast and marks that card "Current plan". Allow switching and cancelling.
- The plan doesn't gate content.

## 6. Data: TMDB

**Key handling**
- Read `TMDB_ACCESS_TOKEN` from `.env.local` on the server only. Never prefix it with `NEXT_PUBLIC_`. Commit `.env.example`.
- Put all calls in `lib/tmdb/`, marked server-only. Client features such as search go through route handlers with validated input.
- If the token is missing, fall back to a small set of typed fixtures so the UI still runs, and show a dev-only notice.

**Endpoints** (base `https://api.themoviedb.org/3`, Bearer token)

| Need | Endpoint |
|---|---|
| Hero, Trending Now | `/trending/movie/week`, `/trending/tv/week` |
| New Releases | `/movie/now_playing`, `/tv/on_the_air` |
| Must-watch | `/movie/top_rated`, `/tv/top_rated` |
| Genres | `/genre/movie/list`, `/genre/tv/list` |
| Genre posters, Top 10 | `/discover/movie`, `/discover/tv` with `with_genres` and a sort |
| Movie detail | `/movie/{id}?append_to_response=credits,videos,reviews` |
| Show detail | `/tv/{id}?append_to_response=aggregate_credits,videos,reviews` |
| Episodes | `/tv/{id}/season/{n}` |
| Director and composer origin | `/person/{id}` (`place_of_birth`) |
| Search | `/search/multi` |

**Where the design and the data differ**
- **Movie and TV genres are different lists.** TV has no Horror. For shows use Action & Adventure, Comedy, Drama, Mystery, and Sci-Fi & Fantasy. Read IDs from the genre endpoints.
- **List endpoints don't include runtime or season count.** Fetch details for the cards that need them, on the server, with a concurrency limit and caching. Hide the chip if the value is missing.
- **TMDB has no view counts.** Show `vote_count` instead, with a suitable icon and an accessible label of "votes".
- **There is no IMDb score.** Label that box "TMDB" and show `vote_average / 2` out of 5. The "StreamVibe" box shows the average of local user reviews, or "Not rated yet".
- **Reviews have no country.** Show the review date in place of "From India". Convert the rating from 10 to 5, and truncate long reviews with "Read more".
- **Composer:** crew member with job "Original Music Composer". Hide the block if there isn't one, and do the same for any other missing field.
- **Languages:** use `spoken_languages`, but label it "Spoken Languages", since TMDB doesn't list dubbed audio.

**Images:** `https://image.tmdb.org/t/p/{size}{path}`. Use `w342` or `w500` for posters, `w1280` for heroes, `w300` for episode stills, `w185` for people. Load them directly through a `next/image` custom loader that picks TMDB sizes, to avoid using up image optimisation quota.

**Caching:** revalidate trending hourly and details daily. Never keep TMDB data longer than 6 months. Deduplicate requests, and handle 404 and 429 properly.

**Attribution (required):** show the TMDB logo, less prominent than the StreamVibe logo, and this exact text in the footer or an About/Credits area:
> This product uses the TMDB API but is not endorsed or certified by TMDB.

## 7. Playback

**Play Now** opens the Watch page. The real film isn't available, so the player plays an openly licensed film and says so with a persistent, unobtrusive label: "Demo playback: *Tears of Steel* (CC BY, Blender Foundation)".

**Trailers.** Open the official YouTube trailer in a dialog using `youtube-nocookie.com` and YouTube's own controls. Don't cover or restyle the YouTube player. Pick a video with `site: YouTube`, `type: Trailer`, official first. Hide the button if there isn't one.

**Hero action buttons.** Play Now, add to watchlist (+ toggles to a tick), like, and a fourth button. In the design that one is a volume icon, but a still image has no sound, so use it for **Watch trailer** with a suitable icon. Every icon button needs an accessible name and pressed state.

**Demo sources.** Keep them in one config file with title, creator, licence, licence URL and stream URL. Assign one per title deterministically, so the same title always plays the same film.
- *Tears of Steel*: `https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8`
- *Big Buck Bunny*: `https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8`

These are public test streams that can disappear. Confirm each one plays and allows cross-origin requests. Before launch, move to self-hosted HLS made with FFmpeg. List every film on the credits page after checking its licence at the source.

**Player features**
- Play/pause, 10-second skip, seek bar with buffered range and time tooltip, volume and mute
- Quality menu (Auto plus levels from the manifest), speed, subtitles when the stream has them
- Fullscreen, picture-in-picture where supported
- Shortcuts: Space/K, J/L, left/right arrows, up/down arrows, M, F, C, Escape. Ignore them while the user is typing.
- Controls hide after 3 seconds of inactivity during playback, but never while paused, focused or in a menu
- Buffering, error and retry states
- Shows: episode list drawer, and a "Next episode" card near the end with a cancellable countdown
- Save progress every few seconds and on exit. Offer resume. Mark complete at 95%.
- Clean up the hls.js instance and all listeners on unmount

## 8. Browser state

One persisted Zustand store, versioned, with migrations:
- `watchlist`, `likes`, `progress` (keyed by title or episode), `plan` (`id`, `period`), `reviews`
- Avoid hydration mismatches: render neutral state on the server, then update after hydration
- Survive blocked or corrupted `localStorage` without crashing

Surface it in the UI:
- "Continue Watching" and "My List" rows at the top of `/browse`, only when they have items
- "Add Your Review" dialog with name, star rating and text. Local reviews appear first, are marked "Your review", and can be deleted. Render as plain text.

## 9. Quality bar

- **Fidelity:** match at 1440 and 390 first, then 1920. Check 768 and 1024 for overflow.
- **Accessibility:** WCAG 2.2 AA. Semantic landmarks, one `h1` per page, skip link, visible focus, full keyboard use, focus trapped in dialogs and restored on close, 44px touch targets on mobile, `prefers-reduced-motion` respected.
- **Performance:** server components by default and client components only where needed. Load the player, hls.js and dialogs on demand. Prioritise only the main hero image. No layout shift from images. Target Lighthouse 90+ on mobile for performance and 95+ for accessibility.
- **States:** every data view has loading, empty and error states. One failed row must not break the page.
- **SEO:** per-page metadata, Open Graph images from backdrops, `noindex` on `/watch`.
- **Interaction:** subtle hover on cards and buttons, 150 to 250ms. No heavy animation.
- **Tests:** unit tests for formatters, TMDB mappers and the store. End-to-end tests for browse to detail to play, resume, watchlist persistence, and plan selection.

## 10. Copy, credit and labelling

Use the screenshots' copy, with these fixes:
- "Free Trail" to "Free Trial", "Gernes" to "Genres", "Telegu" to "Telugu", "Input Feild" to "Input Field"
- "Must - Watch" to "Must-Watch"
- "We Provide you streaming experience across various devices." to "We provide you a streaming experience across various devices."
- Device cards all share the smartphone text. Write a short, accurate line for each.
- Plan table: "Watch on Two device" to "Watch on two devices", and similar

The footer must include, on every page:
- "Design by Anthony Raphael. Built by Uyoyou Edewor." Link both once the user supplies URLs.
- "Portfolio demo. Not a real streaming service."
- TMDB attribution

Footer social links and legal links have no real destination. Point them at the user's own profiles if supplied, otherwise at a short "This is a demo" page. No dead `#` links.

## 11. Phases

1. **Foundation:** project, tokens, font, lint, test setup, layout, Navbar, Footer, shared components, and a dev-only `/styleguide` page showing them all. *Done when* the shell works at every breakpoint.
2. **Home:** all sections, with the TMDB client and fixtures. *Done when* it matches the screenshots at 1440 and 390.
3. **Browse:** hero carousel, all rows, mobile tabs, genre pages.
4. **Detail pages:** movie and show, seasons, trailers, reviews.
5. **Watch:** player, progress, next episode, Continue Watching.
6. **Search and My List.**
7. **Subscriptions and Support.**
8. **Polish:** accessibility and performance passes, metadata, error pages, end-to-end tests, README with screenshots, architecture notes and credits.

Suggested structure:
```
app/            routes and route handlers
components/ui/  primitives
components/     feature folders: media, player, plans, faq, layout
lib/tmdb/       client, types, mappers, fixtures
lib/playback/   demo sources, hls hook
stores/         persisted store
config/         nav, plans, faqs, devices
design/         reference screenshots
```

## 12. Before publishing

- [ ] The user has confirmed the design's licence on its Figma Community page allows public use
- [ ] TMDB key is server-only and absent from the client bundle and git history
- [ ] TMDB, designer and film credits are visible
- [ ] Demo label shows in the footer and during playback
- [ ] No ads or real payments, which could take the project outside TMDB's free non-commercial use
- [ ] Demo streams are self-hosted or confirmed working

## Start here

Read this file and everything in `design/`. Then reply with the screenshots or assets you're missing, any conflicts you found, and your plan for Phase 1. Wait for approval before writing code.
