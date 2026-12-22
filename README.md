# KrishiHaat Client

Next.js frontend for **KrishiHaat**, a Farm-to-Home Harvest Pre-Order Platform for Bangladesh (Programming Hero Assignment 10). Farmer groups publish harvest batches; buyers pre-order and pay through the **SSLCommerz Sandbox**; admins verify operators and reconcile payments.

- **Live site:** https://krishihaat-a10.vercel.app
- **Backend API:** https://krishihaat-a10-server.vercel.app (repository: krishihaat-server)
- **Status page:** `/status` shows real connectivity of the site, the API and the database.

> **Sandbox only.** Payments are SSLCommerz *Sandbox* test transactions; live payments are not supported. Dashboard money figures are labelled "Sandbox" and are not real business revenue. Seeded demo records are shown separately.

## Stack
Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 4, Motion, Lucide, Sonner, Recharts (lazy-loaded). Node **24.x**.

### npm packages and what they are for
| Package | Purpose |
|---|---|
| `next`, `react`, `react-dom` | App Router framework, rendering and the same-origin `/api` proxy |
| `tailwindcss`, `@tailwindcss/turbopack` | styling through semantic design tokens (light and dark) |
| `motion` | restrained reveal and transition animation (respects reduced motion) |
| `lucide-react` | icons |
| `sonner` | toast notifications for every user action (theme and language aware) |
| `recharts` | admin and operator charts (lazy-loaded) |
| `clsx` | conditional class names |
| `typescript`, `eslint`, `eslint-config-next`, `babel-plugin-react-compiler` | type checking, linting and the React compiler (dev) |

There is no UI-kit, i18n or theme library: the Bangla/English dictionary and the theme layer are small first-party modules (see below).

## Features
- **Bangla / English and Dark / Light (Optional Features 4 and 5):** a language toggle (EN | বাং) and a theme toggle are in the navbar and the dashboard top bar. English and light are the defaults; both choices persist in cookies (`kh-lang`, `kh-theme`) that the root layout reads on the server, so the first paint is already correct (no flash, no hydration mismatch) and `<html lang>` follows the choice. The Bangla dictionary is typed: a missing Bangla entry fails the TypeScript build. Dates, numbers and ৳ amounts are locale-aware (Asia/Dhaka). Stored data (crop names, batch titles, districts, user content) is shown as stored. Privacy and Terms stay English-only and say so in Bangla mode; the invoice PDF is English-only by design (the PDF writer uses standard Latin fonts). Colours come from semantic tokens, and status is never conveyed by colour alone.
- **Rating & Review (Optional Feature 1):** a buyer whose order is *delivered and paid* can rate it 1–5 stars with a comment from *My Orders*, then edit or delete it. The batch page lists reviews (first name and initial only, newest first, paginated) with the average and a 1–5 distribution; batch cards show the farm's average rating. Comments are plain text (never rendered as HTML).
- **Public:** home, marketplace with server-side search, filters, sorting and pagination, batch details with availability handling, about, credits, status, custom 404, Privacy Policy and Terms pages.
- **Auth:** email/password registration and login, Google sign-in, role-aware redirects, persistent session, honest sign-out (a failed sign-out never claims success).
- **AI Harvest Assistant:** the page is linked from the navbar and open to everyone to view; asking questions requires a signed-in buyer (anonymous visitors see a login prompt, operators/admins a buyer-only notice). Answers are Gemini-generated from public marketplace data.
- **Buyer:** place pre-orders (whole-kilogram quantities), pay via SSLCommerz Sandbox, verified payment result pages (confirmed / failed / cancelled / duplicate / under review / refund required), order and payment history, **PDF invoice download** (Payment Success page, My Orders and Payment History; paid and refund-state orders only), profile.
- **Operator:** add/edit/cancel/delete batches, image upload, **"Generate Description with AI"** on Add Batch (edit, regenerate, use or discard the draft; never auto-published), order and inventory overview, statistics (verification required).
- **Admin:** operator verification, users, crops, read-only batches view, transactions (risk review, refund reconciliation, re-check pending payments), analytics charts. Admins cannot change batches; only the owning verified operator can.

### Workflows
- **Buyer:** browse and filter batches → open a batch → *Pre-order now* (whole kg, at least the batch’s minimum order; the total is shown before paying and must be between ৳10 and ৳500,000, the gateway’s limits) → pay on the SSLCommerz hosted page → success page with the transaction id → *My Orders* / *Payment History*. A failed or cancelled payment leaves the order payable and nothing is charged.
- **Operator:** register → wait for admin verification → *Add Batch* (optionally draft the description with AI, then edit) → watch orders per batch → mark the batch dispatched, then delivered.
- **Admin:** verify operators → manage users and crops → review all batches and transactions → release or refund risk-held payments → read the analytics.

### Payment status (read this)
The client opens the genuine SSLCommerz sandbox hosted checkout and shows only server-verified results. **Verified:** the full flow against the real sandbox with a local backend (14 of 14 checks, dedicated KrishiHaat sandbox store), **and one controlled end-to-end sandbox payment on the live site on 2026-12-22** (hosted checkout opened, official test card, validated callback, order confirmed/paid, invoice PDF; cancel, failure and forged-callback cases left orders unpaid). Details are in the server README. **Caveat:** until about 04:11 UTC on that day, every attempt from Vercel failed because the sandbox host did not answer connections; the cause of that earlier failure and of its later recovery is not established, so a payment attempt can still show the API’s “payment gateway could not be reached” error (`502`) — the order then stays saved and payable. All payments are sandbox test transactions; no real money is involved.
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
| `NEXT_PUBLIC_API_BASE_URL` | leave **empty** (same-origin proxy). On Vercel it is ignored unless `ALLOW_CROSS_ORIGIN_API=1`, and a Vercel build without `API_ORIGIN` fails |
| `NEXT_PUBLIC_SITE_URL` | canonical site URL for metadata |
| `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_ADDRESS` | public contact details shown in the footer (each hidden when unset; set only owner-approved values) |
| `NEXT_PUBLIC_SOCIAL_X`, `_FACEBOOK`, `_YOUTUBE`, `_LINKEDIN`, `_INSTAGRAM`, `_GITHUB` | full https profile URLs on the matching platform; an unset or non-matching URL renders nothing (GitHub defaults to this project's repository) |

No secret is ever exposed through `NEXT_PUBLIC_*`. Provider credentials (Google, SSLCommerz, Gemini, ImgBB) live only in the backend.

## Roles and authentication
Better Auth (in the backend) provides email/password registration and login; the browser keeps a first-party session cookie through the same-origin proxy, which is used only to establish the session and to mint a short-lived, session-bound bearer JWT (`GET /api/auth/token`). The JWT lives in memory only and is sent as `Authorization: Bearer` on every business API call; the API accepts nothing else on those routes and authorises every request on the server. Roles: **buyer** (`user`), **operator** (admin verification required before creating batches) and **admin**. Route guards in the client only improve navigation; the API is the authority. The database has five application collections (users, crops, batches, orders, payments) — see the server README.

## Sandbox payment (for evaluators)
Use the SSLCommerz **Sandbox** test card on the hosted page: Visa `4111 1111 1111 1111`, expiry `12/30`, CVV `111`, any cardholder name. The sandbox then shows a bank-simulator "OTP Page"; no OTP has to be typed there — press **Success** (**Failed** and **Success with risk** simulate those outcomes). **No real money is charged**; this is a test environment and `SSLCOMMERZ_IS_LIVE` is `false`.

## Evaluator access
The rubric asks for evaluator logins; **no password is stored in this repository.** The Admin, Verified Operator and Buyer accounts and passwords are listed in the submission form (and created with the backend's `scripts/create-evaluator-accounts.ts`, see the server README). They are ordinary accounts (no bypass); email/password sign-in works without Google. Pay with the SSLCommerz **Sandbox** test instruments only; no real money is involved.

> Evaluator accounts: `evaluator.admin@krishihaat.example` (Admin), `evaluator.operator@krishihaat.example` (verified Operator), `evaluator.buyer@krishihaat.example` (Buyer). **Passwords: provided in the submission form** (deliberately not written in a repository that may be public; current as of the 2026-12-22 rotation).

## Known limits
Sandbox payments only; the footer contact details are illustrative (no real business contact) and the site is an academic demonstration; AI and image upload depend on free-tier quotas and degrade honestly (no fabricated AI text) when unavailable.
