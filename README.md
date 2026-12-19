# topo-frontend

The web client for Topo. React 19 + Vite + Tailwind v4 + Zustand. Installs with **pnpm**.

```sh
pnpm install
pnpm dev          # http://localhost:5173, proxies /api and /ws to localhost:8080
pnpm test         # Vitest
pnpm lint
pnpm build        # typecheck + production build
```

## Deploy

Cloudflare builds from the repository root:

- **Root directory:** `/` (empty)
- **Build command:** `pnpm install --frozen-lockfile && pnpm build`
- **Output:** `dist/`. The Worker (`worker.ts`, configured in `wrangler.toml`) serves it and proxies `/api` and `/ws` to the backend. The Pages project uses `functions/` for the same proxy.

- **Secret:** `PROXY_SECRET` (32 or more random characters), the same in the Worker and in the backend. With it, the Worker tells the backend each player's IP, so the limits per IP count players and not Cloudflare. Without it everything works, but players share those limits.
- **Headers:** `public/_headers` has the security headers. A new outside host (API, images, fonts) must be added to its `Content-Security-Policy`.

## Folders

```
src/
├─ app/         entry point, router and page layouts
├─ protocol/    the messages exchanged with the backend
├─ shared/      code with no game knowledge, used by every feature
│  ├─ ui/       Button, Input, Modal, Select, Switch, Card, Badge
│  ├─ styles/   global CSS and design tokens
│  ├─ i18n/     translations (en, es, pt) and the language selector
│  ├─ hooks/    generic hooks (wake lock, haptics)
│  └─ lib/      small helpers (cn)
├─ features/
│  ├─ menu/     main menu, create game, join, tutorial
│  ├─ room/     connection (HTTP API, WebSocket), room state, waiting room
│  ├─ game/     game page, board, cards, drag and drop, rules
│  └─ debug/    /debug page
└─ assets/      card images and the tutorial video
```

Rules of thumb:
- A feature owns its pages, components, state and logic. Put new code in the feature it belongs to.
- `shared/` never imports from `features/`, and `features/` don't reach into each other's internals unless they have to.
- Tests sit next to the code they test (`ScaleManager.test.ts`).
