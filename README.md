# topo-frontend

The web client for Topo. React 19 + Vite + Tailwind v4 + Zustand. Installs with **pnpm**.

```sh
pnpm install
pnpm dev          # http://localhost:5173, proxies /api, /ws and /health to localhost:8080
pnpm test         # Vitest
pnpm lint
pnpm build        # typecheck + production build
```

## Deploy

Cloudflare builds from the repository root:

- **Root directory:** `/` (empty)
- **Build command:** `pnpm install --frozen-lockfile && pnpm build`
- **Output:** `dist/`. The Worker (`worker.ts`, configured in `wrangler.toml`) serves it and proxies `/api`, `/ws` and `/health` to the backend. The Pages project uses `functions/` for the same proxy.

- **Secret:** `PROXY_SECRET` (32 or more random characters), the same in the Worker and in the backend. With it, the Worker tells the backend each player's IP, so the limits per IP count players and not Cloudflare. Without it everything works, but players share those limits.
- **Logs:** errors in the Worker show in the Cloudflare dashboard (`[observability]` in `wrangler.toml`).
- **Headers:** `public/_headers` has the security headers. A new outside host (API, images, fonts) must be added to its `Content-Security-Policy`.

## Folders

```
src/
├─ app/         entry point, router, page frames, the 404 and error pages
├─ net/         everything about the backend: HTTP API, WebSocket, room state, its types
├─ shared/      code with no game knowledge, used by every feature
│  ├─ ui/       Button, Input, Modal, Select, Switch, Card, Badge
│  ├─ styles/   global CSS and design tokens
│  ├─ i18n/     translations (en, es, pt) and the language selector
│  ├─ hooks/    generic hooks (wake lock, page title)
│  └─ lib/      small helpers (cn, storage, media queries)
└─ features/
   ├─ home/     main menu: play, join with a code, open tables
   ├─ invite/   what an invite link opens
   ├─ table/    a room: waiting screen, live game, result, side panel
   ├─ game/     cards, piles, board, dragging, rules, sounds and motion
   ├─ player/   the player's name and turn time
   ├─ learn/    the lessons with Rex, and the rules at a glance; practice/ runs their games in the browser
   ├─ placeholder/  "coming soon" pages
   └─ debug/    /debug and /debug/table, only with `pnpm dev`
public/         copied as it is: icons, link preview, security headers, robots.txt
```

Rules of thumb:
- A feature owns its pages, components, state and logic. Put new code in the feature it belongs to.
- `shared/` never imports from `features/`, and `features/` don't reach into each other's internals unless they have to.
- Tests sit next to the code they test (`ending.test.ts`).
