# Rihla Web — Dubai Experiences Marketplace (Next.js)

Customer storefront plus vendor and admin dashboards for **Rihla**, a marketplace for Dubai experiences: desert safaris, yacht charters, dhow cruises, balloons and Hatta adventures. Bilingual: English and Arabic with full right-to-left layout.

> Backend (NestJS booking engine, double-booking prevention, payouts ledger): https://github.com/vaseem148/experience-booking-marketplace-be

## Stack

Next.js 16 (App Router, `proxy.ts`) · React 19 · TypeScript strict · Tailwind CSS v4 · shadcn/ui (Base UI) · TanStack Query · next-intl (en / ar, `dir="rtl"`, logical CSS) · react-leaflet + OpenStreetMap · Recharts · qrcode.react · @yudiel/react-qr-scanner · sonner

## Run locally

```bash
# 1. start the API (separate repo) on :4001
# 2. then:
pnpm install
cp .env.example .env.local     # API_URL=http://localhost:4001
pnpm dev                       # http://localhost:3001/en  ·  /ar for Arabic
```

Demo accounts (password `Demo@123`), also one-click buttons on the sign-in page: `customer@rihla.demo`, `vendor@rihla.demo`, `admin@rihla.demo`.

| Script                                     |                                                                       |
| ------------------------------------------ | --------------------------------------------------------------------- |
| `pnpm dev` / `build` / `start`             | Port 3001                                                             |
| `pnpm lint` / `typecheck` / `format:check` | ESLint (next config), `tsc`, Prettier + Tailwind plugin               |
| `pnpm test`                                | Node test runner: AED/Dubai-time formatting, en/ar message key parity |

## What's inside

**Customers**

- Landing page: full-bleed hero, search (experience, date, guests), category tiles, trending.
- Browse with URL-synced filters: text, category, date availability, guests, price range, sort, pagination.
- Detail page: gallery, OpenStreetMap location, rating distribution and reviews, date strip → time slots with live remaining seats → guest stepper → price breakdown (5% VAT included).
- Flow: **reserve → 10-minute hold with countdown → pay (Stripe Checkout or mock card page) → QR ticket**. Each reserve attempt sends an `Idempotency-Key`, so retries never double-book; a `SOLD_OUT` race refreshes the slot list.
- My bookings (upcoming/past), ticket with QR + directions, free cancellation (>24h) with refund, reviews after completion.

**Vendors** — KPIs and charts (30-day revenue, 14-day occupancy), today's departures, experience create/edit with image upload, weekly schedule editor, blocked dates, slot calendar with occupancy, bookings table, QR camera check-in (or code entry), earnings: pending/available balances, ledger, payout requests.

**Admins** — GMV, platform revenue, charts by month and category, top experiences, commission rate, vendor and listing approvals, payout queue (approve → mark paid / reject).

## Architecture notes

- **Same-origin API:** `next.config.ts` rewrites `/api/*` to `API_URL`. The browser never calls the API host directly, so the httpOnly refresh cookie is first-party (works on Vercel without third-party cookie issues, no CORS in the browser).
- **Auth:** 15-minute access token kept in memory only; on load and on any 401 the client calls `/api/auth/refresh` once (deduplicated) and retries.
- **i18n:** `src/i18n/*` + `src/proxy.ts` (next-intl). `<html lang dir>` set per locale; layouts use logical properties (`ms-`, `start-`, `text-start`) so RTL needs no overrides. Prices via `Intl.NumberFormat('ar-AE' | 'en-AE', { currency: 'AED' })`, dates pinned to `Asia/Dubai`.
- **Design:** warm desert palette (sand/dune neutrals, terracotta accent, deep sea-teal), Fraunces display + Inter, IBM Plex Sans Arabic for Arabic. Loading skeletons, empty and error states everywhere; images fall back to a placeholder.
- Leaflet and the QR scanner are client-only (`next/dynamic`, `ssr: false`).

## Deploy

**Vercel**

- Framework preset: Next.js · [`vercel.json`](vercel.json) pins install and build to pnpm 11.3.0
- Environment: `API_URL=https://<your-api>.onrender.com` (no trailing slash)
- On the API set `WEB_URL=https://<your-app>.vercel.app` (Stripe return URLs) and `WEB_ORIGIN` to the same origin.

**Docker:** `docker build --build-arg API_URL=https://<api> -t rihla-web . && docker run -p 3001:3001 rihla-web` (standalone output).

## Screenshots

Add screenshots to `docs/screenshots/` (landing, detail, checkout countdown, ticket, vendor dashboard, Arabic RTL).

## Known limitations

- Route protection is client-side (the API enforces roles); dashboards are client-rendered.
- Image uploads are served by the API's local disk.
