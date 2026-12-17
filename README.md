# KrishiHaat Client

Next.js frontend for **KrishiHaat**, a Farm-to-Home Harvest Pre-Order Platform (Programming Hero Assignment 10).

**Checkpoint A10-CP-01 - infrastructure only.** The homepage is a temporary status page; final design and features come in later assignments.

## Stack
Next.js (App Router), TypeScript, Tailwind CSS, ESLint, npm. Deployed on Vercel.

## Architecture
```
src/
  app/          routes and layout
  components/   ui/ shared/ layout/
  features/     feature modules (infra/ status page for now)
  hooks/ lib/ providers/ types/
```

## Local development
```
npm install
cp .env.example .env.local     # set NEXT_PUBLIC_API_BASE_URL
npm run dev                    # http://localhost:3000
npm run lint && npx tsc --noEmit && npm run build
```

## Environment variables
| Name | Purpose |
|---|---|
| NEXT_PUBLIC_API_BASE_URL | Backend base URL, no trailing slash (public; never put secrets here) |

## URLs
- Production frontend: https://krishihaat-a10.vercel.app
- Backend API: https://krishihaat-a10-server.vercel.app

## Future scope
Buyer, Operator and Admin experiences: authentication, crops, harvest batches, pre-orders, payments, dashboards, AI assistance.

