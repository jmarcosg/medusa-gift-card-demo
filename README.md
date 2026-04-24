<p align="center">
  <a href="https://www.medusajs.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://user-images.githubusercontent.com/59018053/229103275-b5e482bb-4601-46e6-8142-244f531cebdb.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://user-images.githubusercontent.com/59018053/229103726-e5b529a3-9b3f-4970-8a1f-c6af37f087bf.svg">
    <img alt="Medusa logo" src="https://user-images.githubusercontent.com/59018053/229103726-e5b529a3-9b3f-4970-8a1f-c6af37f087bf.svg">
    </picture>
  </a>
</p>

<h1 align="center">my-medusa-store</h1>

<p align="center">
  Medusa v2 DTC monorepo — backend + Next.js storefront, with gift card / store credit enabled.
</p>

---

## Overview

This is a two-app monorepo built on **Medusa v2.14** and **Next.js 15**.

```
my-medusa-store/
├── apps/
│   ├── backend/      Medusa server + admin dashboard (port 9000)
│   └── storefront/   Next.js customer-facing store (port 8000)
└── package.json      npm workspaces + turbo orchestration
```

### What's included

- **All of [Medusa's commerce features](https://docs.medusajs.com/resources/commerce-modules)** — cart, checkout, orders, customers, promotions, regions, shipping, taxes.
- **Gift cards & store credit** via `@medusajs/loyalty-plugin`:
  - Apply a gift card code at checkout.
  - Redeem a gift card to a persistent account balance at `/account/gift-cards`.
  - Per-gift-card line in the totals breakdown.
  - See [GIFT_CARD_IMPLEMENTATION.md](GIFT_CARD_IMPLEMENTATION.md) for the full walkthrough.
- **Next.js 15 storefront** (App Router, React 19, Server Actions, Tailwind, `@medusajs/js-sdk`).
- **Monorepo tooling** — npm workspaces + [Turborepo](https://turbo.build) for orchestration.

---

## Prerequisites

- **Node.js** v20+ (`node -v`)
- **npm** v11+ (comes with modern Node)
- **PostgreSQL** v15+ running locally (or a connection string to one)
- **Redis** (optional, only if you enable the Redis cache/event bus; the defaults are in-memory)

---

## Getting started

### 1. Clone and install

```bash
git clone <your-repo-url> my-medusa-store
cd my-medusa-store
npm install
```

> `npm install` runs at the monorepo root. The workspace config installs both `apps/backend` and `apps/storefront` deps in one pass. A `postinstall` hook in `apps/backend` ensures `@medusajs/loyalty-plugin` is reachable from the root — see [GIFT_CARD_IMPLEMENTATION.md](GIFT_CARD_IMPLEMENTATION.md#23-workaround-para-el-hoisting-del-workspace) for details.

### 2. Configure the backend

```bash
cp apps/backend/.env.template apps/backend/.env
```

Edit `apps/backend/.env` — at minimum set `DATABASE_URL`:

```env
DATABASE_URL=postgres://postgres:@localhost:5432/my_medusa_store
# STORE_CORS, ADMIN_CORS, AUTH_CORS, JWT_SECRET, COOKIE_SECRET already have dev defaults
# REDIS_URL is optional
```

Make sure the database exists:

```bash
createdb my_medusa_store
```

### 3. Run migrations

```bash
cd apps/backend
npx medusa db:migrate
```

This creates all Medusa core tables plus the loyalty tables (`loyalty_gift_card`, `store_credit_account`, `account_transaction`) and their link tables.

### 4. Create an admin user

```bash
npx medusa user -e admin@example.com -p supersecret
```

### 5. Configure the storefront

```bash
cp apps/storefront/.env.template apps/storefront/.env.local
```

You'll need a **publishable API key** from the backend admin — but the backend has to be running first. Start the backend (step 6), then:

1. Open http://localhost:9000/app and sign in with the admin user from step 4.
2. Go to **Settings → Publishable API Keys** and copy the key (format: `pk_…`).
3. Paste it into `apps/storefront/.env.local`:

```env
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_xxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_BASE_URL=http://localhost:8000
NEXT_PUBLIC_DEFAULT_REGION=us
```

### 6. Start both apps

From the monorepo root:

```bash
npm run dev
```

This runs `apps/backend` (http://localhost:9000 — admin at `/app`) and `apps/storefront` (http://localhost:8000) in parallel.

**Or run each app individually:**

```bash
# Backend only
npm run backend:dev

# Storefront only
npm run storefront:dev
```

---

## Useful commands

All commands are run from the monorepo root unless noted.

| Command | What it does |
|---|---|
| `npm run dev` | Start backend + storefront together |
| `npm run backend:dev` | Start only the Medusa backend |
| `npm run storefront:dev` | Start only the storefront |
| `npm run build` | Build both apps |
| `npm run start` | Start both apps in production mode |
| `npm run lint` | Lint both apps via turbo |
| `npm run test` | Run tests across workspaces |
| `npm run backend:seed` | Seed the backend with sample data |

### Backend-specific (run from `apps/backend`)

| Command | What it does |
|---|---|
| `npx medusa db:migrate` | Apply pending migrations (including loyalty-plugin tables) |
| `npx medusa user -e EMAIL -p PASSWORD` | Create an admin user |
| `npx medusa exec ./path/to/script.ts` | Run a one-off Medusa script |

---

## Gift Card feature

A full walkthrough of how gift cards / store credit are wired into this project — both backend (plugin install, migration, workflow) and storefront (checkout input, account redemption page, totals breakdown, payment-step fixes) — lives in [GIFT_CARD_IMPLEMENTATION.md](GIFT_CARD_IMPLEMENTATION.md).

**Quick tour:**
- Issue a gift card in the admin dashboard under **Gift Cards**.
- Customer-side: `/[cc]/checkout` → "Add Gift Card Code", or `/[cc]/account/gift-cards` to redeem to balance.

---

## Environment variables

### Backend (`apps/backend/.env`)

| Variable | Description |
|---|---|
| `DATABASE_URL` | Postgres connection string (**required**) |
| `STORE_CORS` | Allowed origins for the store API (default includes `http://localhost:8000`) |
| `ADMIN_CORS` | Allowed origins for the admin API |
| `AUTH_CORS` | Allowed origins for the auth API |
| `JWT_SECRET` / `COOKIE_SECRET` | Secrets for session + tokens (change before deploying) |
| `REDIS_URL` | Optional Redis connection (falls back to in-memory) |

### Storefront (`apps/storefront/.env.local`)

| Variable | Description | Default |
|---|---|---|
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | Publishable key from the backend admin | — |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | Backend URL | `http://localhost:9000` |
| `NEXT_PUBLIC_DEFAULT_REGION` | Default region country code | `us` |
| `NEXT_PUBLIC_BASE_URL` | Storefront base URL | `http://localhost:8000` |
| `NEXT_PUBLIC_STRIPE_KEY` | Stripe publishable key (optional, only if using Stripe) | — |

---

## Resources

- [Medusa Documentation](https://docs.medusajs.com)
- [Medusa Loyalty Plugin](https://docs.medusajs.com/resources/commerce-modules/store-credit)
- [Next.js Documentation](https://nextjs.org/docs)
- [Turborepo Documentation](https://turbo.build/repo/docs)
