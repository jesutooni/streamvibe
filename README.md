# StreamVibe

A responsive streaming-service website with real movie and show data and a working video player. Built with Next.js, TypeScript and Tailwind CSS.

**Portfolio demo. Not a real streaming service.** Openly licensed films play in place of the real titles, and nothing can be bought.

![Home page](docs/screenshots/home.jpg)

| Browse | Movie |
|---|---|
| ![Browse page with a featured movie](docs/screenshots/browse.jpg) | ![Movie page for Inception](docs/screenshots/movie.jpg) |
| **Search** | **Subscriptions** |
| ![Search results for "dune"](docs/screenshots/search.jpg) | ![Three plans with prices in naira](docs/screenshots/subscriptions.jpg) |

| Home | Browse | Support |
|---|---|---|
| ![Home page on a phone](docs/screenshots/home-mobile.jpg) | ![Browse page on a phone](docs/screenshots/browse-mobile.jpg) | ![Support page on a phone](docs/screenshots/support-mobile.jpg) |

## Features

- Browse trending, new and top rated titles, genres and Top 10 lists
- Movie and show pages with cast, seasons, trailers and reviews
- Custom video player with keyboard shortcuts, quality, speed and subtitles, resume, and next episode
- Search with suggestions as you type
- Watchlist, likes, reviews, progress and chosen plan, saved in the browser
- Works from 320px to 1920px wide, by keyboard, and with reduced motion

## Run it

You need Node.js and pnpm.

```bash
pnpm install
cp .env.example .env.local   # then add your TMDB Read Access Token
pnpm dev
```

Get a free token from [TMDB's API settings](https://www.themoviedb.org/settings/api). Without one, the site runs on sample data.

To publish it, set `TMDB_ACCESS_TOKEN` on your host. Outside Vercel, also set `SITE_URL` to the public address.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Development server. Shared components are at `/styleguide`. |
| `pnpm build`, `pnpm start` | Production build and server |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Route types, then TypeScript |
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | Browser tests, using your installed Chrome. Stop `pnpm dev` first. |
| `pnpm screenshots` | Retakes the images above from a running site |

The screenshots contain TMDB images, which may not be kept for more than six months. They were last taken in December 2026.

## How it works

See the [architecture notes](docs/architecture.md).

## Credits

- Design by Anthony Raphael. Built by Uyoyou Edewor.
- Data and images from [TMDB](https://www.themoviedb.org). This product uses the TMDB API but is not endorsed or certified by TMDB.
- [Tears of Steel](https://mango.blender.org) and [Big Buck Bunny](https://peach.blender.org) by the Blender Foundation, under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- Icons from [Lucide](https://lucide.dev), and flags from [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons).
