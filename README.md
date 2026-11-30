# SanShubh Alankar — One Gram Gold & Premium Imitation Jewellery

> **Beauty That Sparkles, Elegance That Lasts** · Pune, Maharashtra, India · [@sanshubh_alankar](https://instagram.com/sanshubh_alankar)

Full-stack e-commerce platform for **SanShubh Alankar** (Bridal, Antique & Daily Wear One Gram Gold & Premium Imitation Jewellery, ₹399–₹2,499), built as a **Medusa v2 + Next.js 15** monorepo backed by **Supabase PostgreSQL** and **Razorpay**.

- 📐 **System & Data Flow Diagrams:** [architecture.md](./architecture.md)
- 📊 **Project & Engineering Report:** [report.md](./report.md)

---

## Tech Stack

- **Backend (`backend/`)**: [Medusa v2](https://medusajs.com) commerce server + built-in **Medusa Admin Dashboard** (`/app`), custom **Razorpay** Payment Provider (`pp_razorpay_razorpay`), custom **Contact Inquiries** and **Wishlist** modules, and Admin UI extensions.
- **Storefront (`storefront/`)**: **Next.js 15 (App Router, React 19)** with Tailwind CSS, Playfair Display + Inter editorial design system, connected to Medusa via `@medusajs/js-sdk` and `/api/v1/*` BFF routes.
- **Database**: **Supabase PostgreSQL** (via Supavisor Session Pooler) or optional local PostgreSQL via `docker-compose.yml`.
- **Payments**: **Razorpay** (UPI, Cards, NetBanking in INR with server-side HMAC-SHA256 verification).

---

## Project Structure

```text
.
├── backend/                     # Medusa v2 server & Admin Dashboard (:9000)
│   ├── medusa-config.ts
│   ├── src/
│   │   ├── admin/
│   │   │   ├── routes/contact/  # Admin "Contact Inquiries" page
│   │   │   └── widgets/         # Product "SanShubh Alankar Jewellery Specifications" widget
│   │   ├── api/                 # Custom /store/* & /admin/* routes
│   │   ├── modules/
│   │   │   ├── razorpay/        # Custom Razorpay Payment Provider (INR)
│   │   │   ├── contact/         # ContactMessage DML module + migrations
│   │   │   └── wishlist/        # WishlistItem DML module + migrations
│   │   └── scripts/seed.ts      # India/INR region, Pune Atelier & 14-piece catalog seed
│   └── .env.example
├── storefront/                  # SanShubh Alankar Next.js 15 storefront (:3000)
│   ├── public/images/           # Editorial & catalog jewellery photography
│   ├── src/
│   │   ├── app/                 # Pages & /api/v1/* Medusa-backed BFF routes
│   │   ├── components/          # Storefront UI components
│   │   └── lib/                 # medusa.ts, api.ts, auth.ts, cart.ts, wishlist.ts, razorpay.ts
│   ├── DESIGN_SYSTEM.md
│   └── .env.example
├── architecture.md              # Full architecture, user flows, DB schema & API docs
├── report.md                    # Executive & engineering project report
├── docker-compose.yml           # Optional local PostgreSQL 16 for development
└── package.json                 # Root orchestration scripts
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm run install:all
```

> `backend/` (React 18 for Medusa Admin) and `storefront/` (React 19 for Next.js 15) intentionally install isolated `node_modules` via `npm --prefix`.

### 2. Configure Environment Variables

```bash
cp backend/.env.example backend/.env
cp storefront/.env.example storefront/.env.local
```

- **Database (`backend/.env`)**: Set `DATABASE_URL` to your Supabase PostgreSQL Session Pooler URI (with `DATABASE_SSL=true`), or start local Postgres via `docker compose up -d`.
- **Razorpay**: Set `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` in `backend/.env`, and `NEXT_PUBLIC_RAZORPAY_KEY_ID` in `storefront/.env.local`.

### 3. Migrate & Seed Database

```bash
npm run db:migrate
npm run seed
```

Copy the `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` printed by `npm run seed` into `storefront/.env.local`.

### 4. Create a Medusa Admin User

```bash
cd backend && npx medusa user -e admin@sanshubhalankar.in -p <your-password>
```

### 5. Run Locally

In two terminals from the repo root:

```bash
npm run dev:backend      # Medusa API (:9000) & Admin Dashboard (http://localhost:9000/app)
npm run dev:storefront   # SanShubh Alankar Storefront (http://localhost:3000)
```

---

## Useful Commands

```bash
npm run typecheck        # TypeScript check across backend & storefront
npm run build            # Full production build (Medusa + Admin + Next.js)
npm run db:migrate       # Run Medusa core & custom module migrations
npm run seed             # Idempotently seed/update Pune studio, categories & 14 products
```
