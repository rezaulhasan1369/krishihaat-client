# KrishiHaat Client

Next.js frontend for **KrishiHaat**, a Farm-to-Home Harvest Pre-Order Platform (Programming Hero Assignment 10).

**Checkpoint A10-CP-02 - UI/UX and presentation layer.** All 24 page types are designed and built against **synthetic fixtures**. Authentication, payments, AI and real data are **not connected yet**; nothing in the UI claims otherwise.

## Design direction: Organic Editorial Experience
Forest green, warm ivory, sage and restrained harvest amber. Playfair Display for editorial headings, Manrope for functional text. Motion is subtle and respects `prefers-reduced-motion`. Tokens live in `src/app/globals.css` (`@theme`). Photography is openly licensed; see [docs/IMAGE-SOURCES.md](docs/IMAGE-SOURCES.md).

## Stack
Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 4, Motion, Lucide, Sonner, Recharts (lazy loaded). Node **24.x**.

## Architecture
```
src/
  app/          routes: (public), (auth), dashboard/**, status, not-found
  components/   ui/ (primitives)  shared/  layout/  dashboard/  brand/
  features/     home, batches, auth, payments, ai, profile, dashboard, infra
  fixtures/     SYNTHETIC data (index.ts, users.ts)
  lib/data/     the single data-access boundary
  lib/          status maps, formatting, nav, api probe, config
  hooks/ providers/ types/
```

## Preview mode
Set `NEXT_PUBLIC_UI_PREVIEW=true` to show a banner and a role switcher (Visitor, Buyer, Buyer with no activity, Operator, Unverified operator, Admin) stored in `localStorage`. It is a presentation aid, not authentication: no token or session exists. Preview builds send `noindex` (meta and `X-Robots-Tag`). Without the flag, the switcher is absent.

Derived batch states `sold_out` and `harvest_closed` are UI-only and are not database enum values.

## Integration contract (next checkpoints)
Replace the functions in `src/lib/data/index.ts` with API calls; page components should not change. Search, filtering and pagination are currently done in memory on fixtures and must move server-side. Real auth, role guards, orders, SSLCommerz and the Gemini assistant are deferred.

## Local development
```
npm install
cp .env.example .env.local     # NEXT_PUBLIC_API_BASE_URL, NEXT_PUBLIC_UI_PREVIEW
npm run dev                    # http://localhost:3000
npm run lint && npx tsc --noEmit && npm run build
```

## Environment variables
| Name | Purpose |
|---|---|
| NEXT_PUBLIC_API_BASE_URL | Backend base URL, no trailing slash (public; no secrets) |
| NEXT_PUBLIC_UI_PREVIEW | `true` enables preview mode (banner, role switcher, noindex) |
| NEXT_PUBLIC_SITE_URL | Canonical site URL for metadata |

## URLs
- Production frontend: https://krishihaat-a10.vercel.app
- Backend API: https://krishihaat-a10-server.vercel.app
