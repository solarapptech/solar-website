# AGENTS.md

Solar Spark Currency Compass — proyecto de SolarTech.

## Project architecture

- TanStack Start with React and TypeScript; this is the supported web stack.
- Keep the public rate stream in a client hook (`src/hooks/use-rates.ts`) and pure parsing/conversion helpers in `src/lib/rates.ts`; no user data is stored and rates come from the owner's SSE service at `https://solartech.onrender.com`.
- Production build targets a Node.js server via Nitro (`node-server` preset); the server entry is `src/server.ts` with SSR error handling.
- Static assets live in `src/assets/` (imported through Vite) and `public/`.

## Conventions

- File-based routing in `src/routes/`; `routeTree.gen.ts` is auto-generated, never edit by hand.
- The home page (`src/routes/index.tsx`) drives several scroll animations from a single `progress` value (scrollY normalized against scroll distance): the hero icon curtain wipe (`.hero-icon` translateY + `.hero-line`), the `.transition-line` width, and the `.solar-word` reveal in `#descubre`. Keep these in sync when adjusting scroll behavior.
- Docs must stay in sync with code changes (see README.md for commands).
