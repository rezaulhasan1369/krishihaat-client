# KrishiHaat Client

Next.js frontend for **KrishiHaat**, a Farm-to-Home Harvest Pre-Order Platform for Bangladesh (Programming Hero Assignment 10). Farmer groups publish harvest batches; buyers pre-order and pay through the **SSLCommerz Sandbox**; admins verify operators and reconcile payments.

- **Live site:** https://krishihaat-a10.vercel.app
- **Backend API:** https://krishihaat-a10-server.vercel.app (repository: krishihaat-server)
- **Status page:** `/status` shows real connectivity of the site, the API and the database.

> **Sandbox only.** Payments are SSLCommerz *Sandbox* test transactions; live payments are not supported. Dashboard money figures are labelled "Sandbox" and are not real business revenue. Seeded demo records are shown separately.

## Stack
Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 4, Motion, Lucide, Sonner, Recharts (lazy-loaded). Node **24.x**.

## Features
- **Public:** home, marketplace with server-side search, filters, sorting and pagination, batch details with availability handling, AI Harvest Assistant, about, credits, status, custom 404.
- **Auth:** email/password registration and login, Google sign-in, role-aware redirects, persistent session, honest sign-out (a failed sign-out never claims success).
- **Buyer:** place pre-orders, pay via SSLCommerz Sandbox, verified payment result pages (confirmed / failed / cancelled / duplicate / under review / refund required), order and payment history, profile.
- **Operator:** add/edit/cancel/delete batches, image upload, order and inventory overview, statistics (verification required).
- **Admin:** operator verification, users, crops, batches, transactions (risk review, refund reconciliation, re-check pending payments), analytics charts.

## Architecture
```
src/
  app/          routes: (public), (auth), dashboard/{user,operator,admin,profile}, status, not-found
  components/   ui/ (primitives)  shared/  layout/  dashboard/  brand/
  features/     home, batches, auth, payments, ai, profile, dashboard, infra
  lib/data/     the single data-access boundary (calls the API)
  lib/          http client, status maps, formatting, nav, safe redirects
  hooks/ providers/ types/
```
**Same-origin API proxy:** the browser only talks to `/api/*` on the frontend origin; `next.config` rewrites it to the backend (`API_ORIGIN`). Auth cookies are therefore first-party. Server components read `API_ORIGIN` directly.

## Local development
```
npm ci
cp .env.example .env.local     # set API_ORIGIN=http://localhost:5000
npm run dev                    # http://localhost:3000   (start krishihaat-server on :5000 first)
npm run lint && npx tsc --noEmit && npm run build
```
`API_ORIGIN` is read at **build time** for the rewrite, so set it before `npm run build`.

## Environment variables (names only)
| Name | Purpose |
|---|---|
| `API_ORIGIN` | server-only backend origin the `/api` proxy forwards to |
| `NEXT_PUBLIC_API_BASE_URL` | leave empty for the same-origin proxy (recommended) |
| `NEXT_PUBLIC_SITE_URL` | canonical site URL for metadata |
| `NEXT_PUBLIC_CONTACT_EMAIL` | public contact address |

No secret is ever exposed through `NEXT_PUBLIC_*`. Provider credentials (Google, SSLCommerz, Gemini, ImgBB) live only in the backend.

## Evaluator access
Demo accounts for the buyer, operator and admin roles are provided through the **submission form**, not in this repository. They are ordinary accounts (no bypass). Email/password sign-in works without Google. Use the SSLCommerz Sandbox test instruments shown on the gateway page; no real money is involved.

## Known limits
Sandbox payments only; AI and image upload depend on free-tier quotas and degrade honestly (no fabricated AI text) when unavailable.
