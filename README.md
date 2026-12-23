# StreamVibe

A responsive streaming-service website built with Next.js, TypeScript and Tailwind CSS. Portfolio demo, not a real streaming service.

## Run it

```bash
pnpm install
cp .env.example .env.local   # then add your TMDB Read Access Token
pnpm dev
```

Shared components are shown at `/styleguide`, in development only.

## Checks

| Command | What it does |
|---|---|
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Route types, then TypeScript |
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | Browser tests, using your installed Chrome |
| `pnpm build` | Production build |

## Credits

Design by Anthony Raphael. Built by Uyoyou Edewor.
This product uses the TMDB API but is not endorsed or certified by TMDB.
