# Solar Spark Currency Compass

Landing page and currency calculator for **Solar**, the Android app by SolarTech. Shows live exchange rates (USD, EUR, Binance USDT, BRL, PayPal, Zinli) streamed over SSE from `https://solartech.onrender.com`, converts to bolívares, and links to the app on Google Play.

## Tech stack

- TanStack Start + React + TypeScript
- Tailwind CSS 4, Vite 8, Nitro (`node-server` preset)
- Vitest + Testing Library
- Package manager: Bun (`bun.lock`, `bunfig.toml`)

## Development

Requires Node.js >= 20.19 (or >= 22.12) and Bun.

```sh
git clone <this-repository-url>
cd solar-spark-currency-compass
bun install
bun run dev      # vite dev server
bun run test     # vitest
bun run lint     # eslint
bun run build    # vite build + nitro -> .output/
bun run preview  # vite preview
```

## Production

`bun run build` emits a self-contained Node server in `.output/`. Run it with:

```sh
node .output/server/index.mjs
```

Set `PORT`/`HOST` environment variables as needed by your platform.

## Assets

Images and the showcase video live in `src/assets/` and are imported directly (`import url from '@/assets/file.png'`). `public/` holds files served at the site root (favicon, robots.txt).
