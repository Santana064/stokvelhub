# StokvelHub

**Run your stokvel without the stress.** StokvelHub is a mobile-first web app that
helps South African savings groups (stokvels) track contributions, manage
payouts, and stay transparent — replacing paper books, lost records, and "the
treasurer ran away with the money" disputes.

Built with Next.js 14, TypeScript, Prisma, PostgreSQL, NextAuth and PayFast.

---

## Table of contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Local setup](#local-setup)
4. [Environment variables](#environment-variables)
5. [Database & seed data](#database--seed-data)
6. [Project structure](#project-structure)
7. [Payments (PayFast)](#payments-payfast)
8. [Phase 4 — Deployment guide](#phase-4--deployment-guide)
9. [Going live checklist](#going-live-checklist)

---

## Features

- **Email/password + Google sign-in** (Auth.js / NextAuth v5).
- **Create or join a stokvel** with a shareable join code.
- **Member management** — approve/decline join requests, promote treasurers, remove members.
- **Transparent ledger** — every member sees who has paid this cycle. No more secret books.
- **Contributions** — treasurer logs cash payments; members can pay online via PayFast.
- **Payouts** — schedule and mark rotational or pooled payouts.
- **Freemium billing** — free up to 5 members; R49/month per group via PayFast unlocks unlimited members.
- **Notifications** — in-app, plus optional email (Resend) and WhatsApp (Cloud API).
- **CSV export** of all contributions.
- **Admin dashboard** for the platform owner (users, groups, MRR, totals).
- **Mobile-first, low-data UI**, PWA manifest, SEO meta tags, sitemap & robots.

---

## Tech stack

| Layer        | Choice                                  |
| ------------ | --------------------------------------- |
| Framework    | Next.js 14 (App Router) + TypeScript    |
| Styling      | Tailwind CSS                            |
| Database     | PostgreSQL                              |
| ORM          | Prisma                                  |
| Auth         | Auth.js (NextAuth v5) — Credentials + Google |
| Payments     | PayFast (sandbox → live)                |
| Email        | Resend (optional)                       |
| WhatsApp     | WhatsApp Cloud API (optional)           |
| Hosting      | Vercel (app) + Neon/Supabase (database) |

---

## Local setup

### Prerequisites

- Node.js 20+ and npm
- Docker (for a local PostgreSQL) **or** any PostgreSQL 14+ instance

### 1. Install dependencies

```bash
npm install
```

### 2. Start PostgreSQL (Docker)

```bash
docker run --name stokvelhub-db -e POSTGRES_USER=stokvel \
  -e POSTGRES_PASSWORD=stokvel -e POSTGRES_DB=stokvelhub \
  -p 5432:5432 -d postgres:16
```

### 3. Configure environment

```bash
cp .env.example .env
# then edit .env — at minimum set DATABASE_URL and AUTH_SECRET
# generate a secret with:  openssl rand -base64 32
```

### 4. Create the schema and seed demo data

```bash
npm run db:migrate   # apply migrations
npm run db:seed      # create demo users + a sample stokvel
```

### 5. Run the dev server

```bash
npm run dev
# open http://localhost:3000
```

### Demo login

| Email                      | Password      | Role             |
| -------------------------- | ------------- | ---------------- |
| `admin@stokvelhub.co.za`   | `password123` | Platform admin + treasurer |
| `thandi@example.com`       | `password123` | Member           |
| `sipho@example.com`        | `password123` | Member           |

Demo stokvel join code: **`DEMO24`**

---

## Environment variables

See [`.env.example`](./.env.example). Summary:

| Variable                    | Required | Notes |
| --------------------------- | -------- | ----- |
| `DATABASE_URL`              | ✅       | PostgreSQL connection string |
| `AUTH_SECRET`               | ✅       | `openssl rand -base64 32` |
| `AUTH_URL`                  | ✅ (prod)| e.g. `https://stokvelhub.co.za` |
| `NEXT_PUBLIC_APP_URL`       | ✅       | Public base URL, used in PayFast return URLs |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | ⬜ | Enables Google sign-in when both set |
| `PAYFAST_MODE`              | ✅       | `sandbox` or `live` |
| `PAYFAST_MERCHANT_ID`       | ✅       | From your PayFast dashboard |
| `PAYFAST_MERCHANT_KEY`      | ✅       | From your PayFast dashboard |
| `PAYFAST_PASSPHRASE`        | ⬜       | Strongly recommended; set the same value in PayFast |
| `SUBSCRIPTION_PRICE_ZAR`    | ⬜       | Monthly group price (default `49.00`) |
| `RESEND_API_KEY`            | ⬜       | Enables email notifications |
| `WHATSAPP_TOKEN` / `WHATSAPP_PHONE_NUMBER_ID` | ⬜ | Enables WhatsApp notifications |

Everything marked ⬜ is optional — the app boots and runs without it (those
features degrade gracefully).

---

## Database & seed data

```bash
npm run db:migrate   # prisma migrate deploy (apply existing migrations)
npm run db:push      # push schema without a migration (dev only)
npm run db:seed      # seed demo users + stokvel
npm run db:reset     # DROP everything and re-seed (dev only!)
```

---

## Project structure

```
stokvelhub/
├─ prisma/
│  ├─ schema.prisma        # data model (users, stokvels, contributions, payouts, …)
│  ├─ migrations/          # SQL migrations
│  └─ seed.ts              # demo data
├─ public/                 # icon, PWA manifest
├─ src/
│  ├─ app/
│  │  ├─ (app)/            # authenticated app (dashboard, stokvels, admin)
│  │  │  ├─ dashboard/
│  │  │  ├─ stokvels/[id]/ # overview, members, payouts, settings
│  │  │  └─ admin/
│  │  ├─ api/              # route handlers (stokvels, payments, admin, auth, …)
│  │  ├─ login/ register/  # auth pages
│  │  ├─ page.tsx          # marketing landing
│  │  ├─ pricing/ about/   # marketing pages
│  │  ├─ sitemap.ts robots.ts layout.tsx
│  ├─ components/          # UI primitives + feature components
│  ├─ lib/                 # db, auth, payfast, notify, money, validators, utils
│  └─ server/              # business logic (stokvels, ledger, access guards)
└─ README.md
```

---

## Payments (PayFast)

StokvelHub uses [PayFast](https://www.payfast.co.za/), a South-African gateway.

- **Contributions** — a member clicks *Pay my contribution online*; we create a
  `PENDING` contribution and redirect to PayFast. On success, PayFast calls our
  **ITN webhook** (`/api/payments/payfast/notify`) and we mark it `CONFIRMED`.
- **Subscriptions** — a treasurer upgrades a group to the R49/month plan; the
  same ITN webhook activates the subscription and lifts the member cap.

In `sandbox` mode the app uses PayFast's public sandbox credentials so you can
test the full flow without real money. See the deployment guide for going live.

> **Note on the webhook:** PayFast must be able to reach
> `https://YOUR_DOMAIN/api/payments/payfast/notify` over the public internet.
> It will not reach `localhost` — use the live URL after deployment, or a tunnel
> (e.g. `ngrok`) for local webhook testing.

---

## Phase 4 — Deployment guide

This deploys the app on **Vercel** (frontend + API in one Next.js app) with a
**Neon** (or Supabase) PostgreSQL database — both have free tiers.

### Step 1 — Provision the database (Neon)

1. Create a free account at [neon.tech](https://neon.tech) and a new project.
   Pick the region closest to your users (e.g. `eu-central` / `aws-eu-west`;
   true `af-south-1` Cape Town needs paid AWS RDS — documented as a later upgrade).
2. Copy the **pooled** connection string. It looks like:
   `postgresql://USER:PASSWORD@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require`
3. Keep it for Step 3.

> Supabase alternative: create a project, then use **Project Settings →
> Database → Connection string (URI)**.

### Step 2 — Push the code to GitHub

```bash
git init
git add .
git commit -m "Initial StokvelHub"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/stokvelhub.git
git push -u origin main
```

### Step 3 — Deploy on Vercel

1. Go to [vercel.com](https://vercel.com), **Add New → Project**, and import the
   GitHub repo.
2. Framework preset is auto-detected as **Next.js**. Leave build settings default
   (build command `npm run build`, which runs `prisma generate && next build`).
3. Add **Environment Variables** (Settings → Environment Variables):
   - `DATABASE_URL` = the Neon pooled connection string
   - `AUTH_SECRET` = `openssl rand -base64 32`
   - `AUTH_URL` = `https://YOUR-PROJECT.vercel.app` (update after you add a domain)
   - `NEXT_PUBLIC_APP_URL` = same as `AUTH_URL`
   - `PAYFAST_MODE` = `sandbox` (switch to `live` later)
   - `PAYFAST_MERCHANT_ID`, `PAYFAST_MERCHANT_KEY`, `PAYFAST_PASSPHRASE`
   - optional: `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `RESEND_API_KEY`,
     `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `SUBSCRIPTION_PRICE_ZAR`
4. Click **Deploy**.

### Step 4 — Run migrations against the production database

From your machine, with the production `DATABASE_URL` exported:

```bash
DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require" npm run db:migrate
# optional: seed an admin/demo group
DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require" npm run db:seed
```

(Alternatively add a Vercel build step or a one-off job; running locally against
the prod URL is simplest for launch.)

### Step 5 — Custom `.co.za` domain

1. Register the domain with a South African registrar
   ([domains.co.za](https://domains.co.za), [Afrihost](https://www.afrihost.com),
   [Hetzner](https://www.hetzner.co.za)).
2. In **Vercel → Project → Settings → Domains**, add `stokvelhub.co.za` and
   `www.stokvelhub.co.za`.
3. Vercel shows the DNS records to set. At your registrar:
   - `A` record `@` → `76.76.21.21` (Vercel's IP, shown in the dashboard), **or**
   - `CNAME` `www` → `cname.vercel-dns.com`
   - Use the apex/`ALIAS` option Vercel suggests for the root domain.
4. Wait for DNS to propagate (minutes to a few hours).
5. Update `AUTH_URL` and `NEXT_PUBLIC_APP_URL` env vars to the custom domain and
   redeploy.

### Step 6 — SSL

SSL is **automatic** on Vercel — once the domain verifies, Vercel provisions and
renews a Let's Encrypt certificate. No action needed. Force HTTPS is on by default.

### Step 7 — Payment gateway: test → live

**Test (sandbox):** keep `PAYFAST_MODE=sandbox`. Use the [PayFast sandbox](https://sandbox.payfast.co.za)
to simulate payments. Verify a contribution and a subscription complete and that
the ITN webhook flips their status (check the group ledger / settings page).

**Go live:**

1. Create/verify a merchant account at [payfast.co.za](https://www.payfast.co.za)
   (needs your business + bank details).
2. From the PayFast dashboard, copy your **Merchant ID** and **Merchant Key**, and
   set a **Passphrase** (Settings → Integration).
3. In Vercel, set `PAYFAST_MODE=live`, `PAYFAST_MERCHANT_ID`,
   `PAYFAST_MERCHANT_KEY`, `PAYFAST_PASSPHRASE` to the live values, and redeploy.
4. In PayFast, set the **ITN (Notify) URL** to
   `https://stokvelhub.co.za/api/payments/payfast/notify` if required, and
   whitelist your domain.
5. Do one small real transaction to confirm end-to-end, then refund it.

---

## Going live checklist

- [ ] `AUTH_SECRET` is a fresh strong secret (not the dev default)
- [ ] `AUTH_URL` and `NEXT_PUBLIC_APP_URL` point at the real domain
- [ ] Production migrations applied (`npm run db:migrate`)
- [ ] `PAYFAST_MODE=live` with live merchant credentials + passphrase
- [ ] ITN webhook reachable over HTTPS and tested
- [ ] (Optional) Google OAuth redirect URIs include the production domain
- [ ] (Optional) Resend domain verified for email; WhatsApp number approved
- [ ] Promote your own user to platform `ADMIN` to access `/admin`

---

Made in South Africa. 🇿🇦
