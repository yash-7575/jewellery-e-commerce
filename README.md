# AARANYA — Fine Jewellery Commerce (Medusa v2 + Next.js 15)

AARANYA is a luxury fine jewellery storefront and commerce backend built as a two-app monorepo:

- **`backend/`** — [Medusa v2](https://medusajs.com) commerce server + built-in **Medusa Admin Dashboard** (`/app`), custom **Razorpay** payment provider, **Contact Inquiries** and **Wishlist** modules, and Admin UI extensions for jewellery metadata.
- **`storefront/`** — **Next.js 15 (App Router)** storefront preserving AARANYA's editorial cream-and-forest design system (`storefront/DESIGN_SYSTEM.md`), connected to Medusa via `@medusajs/js-sdk`.

---

## Project Structure

```text
.
├── backend/                     # Medusa v2 server & Admin Dashboard (:9000)
│   ├── medusa-config.ts
│   ├── src/
│   │   ├── admin/
│   │   │   ├── routes/contact/  # Admin "Contact Inquiries" page
│   │   │   └── widgets/         # Product "Jewellery Specifications" widget
│   │   ├── api/                 # Custom /store/* & /admin/* routes
│   │   ├── modules/
│   │   │   ├── razorpay/        # Custom Razorpay Payment Provider (INR)
│   │   │   ├── contact/         # ContactMessage DML module
│   │   │   └── wishlist/        # WishlistItem DML module
│   │   └── scripts/seed.ts      # India/INR region, Jaipur Atelier & catalog seed
│   └── .env.example
├── storefront/                  # AARANYA Next.js 15 storefront (:3000)
│   ├── src/
│   │   ├── app/                 # Pages & /api/v1/* Medusa-backed BFF routes
│   │   ├── components/          # Storefront UI components
│   │   └── lib/                 # medusa.ts, api.ts, auth.ts, cart.ts, razorpay.ts
│   ├── DESIGN_SYSTEM.md
│   └── .env.example
├── docker-compose.yml           # Optional local PostgreSQL 16 for development
└── package.json                 # Root orchestration scripts
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure PostgreSQL & Environment Variables

Copy the example env files:

```bash
cp backend/.env.example backend/.env
cp storefront/.env.example storefront/.env.local
```

Set `DATABASE_URL` in `backend/.env`:
- **Supabase PostgreSQL**: paste your Supabase Postgres connection string and set `DATABASE_SSL=true`.
- **Or Local Docker PostgreSQL**: run `docker compose up -d` and keep the default `postgres://postgres:postgres@localhost:5432/aaranya_medusa`.

Add your Razorpay test/live keys (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` in `backend/.env`, and `NEXT_PUBLIC_RAZORPAY_KEY_ID` in `storefront/.env.local`).

### 3. Migrate & Seed Database

```bash
npm run db:migrate
npm run seed
```

Copy the `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` printed by `npm run seed` into `storefront/.env.local`.

Create your first Medusa Admin user:

```bash
npx --prefix backend medusa user -e admin@aaranya.in -p your-strong-password
```

### 4. Run Locally

In two terminals:

```bash
npm run dev:backend      # Medusa API (:9000) & Admin Dashboard (:9000/app)
npm run dev:storefront   # AARANYA Storefront (:3000)
```

---

## Verification & Build Commands

```bash
npm run typecheck        # TypeScript check for both backend and storefront
npm run build            # Production build for Medusa backend + Admin + Next.js storefront
```
