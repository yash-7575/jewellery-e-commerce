# AGENTS.md

Guidance for AI coding agents working in this repository.

SanShubh Alankar (`@sanshubh_alankar`, Pune, India) is a One Gram Gold & Premium Imitation Jewellery e-commerce monorepo powered by **Medusa v2** (`backend/`) and a **Next.js 15 App Router** storefront (`storefront/`).

- **`backend/`**: Medusa v2 commerce server, PostgreSQL (MikroORM), built-in **Medusa Admin Dashboard** (`/app`), custom Razorpay Payment Provider, Contact & Wishlist modules, and Admin UI extensions.
- **`storefront/`**: SanShubh Alankar's luxury storefront UI (`DESIGN_SYSTEM.md`), talking to Medusa v2 via `@medusajs/js-sdk` and `/api/v1/*` BFF route handlers.

> Note: `backend/` (React 18 for Medusa Admin) and `storefront/` (React 19 for Next.js 15) intentionally keep isolated `node_modules` via `npm --prefix` scripts in the root `package.json` to avoid React 18/19 hoisting collisions.

## Commands

```bash
npm run install:all        # install deps in both backend/ and storefront/
npm run dev:backend        # Medusa v2 server + Admin Dashboard (:9000, /app)
npm run dev:storefront     # Next.js 15 storefront (:3000)
npm run typecheck          # tsc --noEmit in both backend/ and storefront/
npm run build              # medusa build + next build (both must exit 0)
npm run db:migrate         # run Medusa & custom module migrations
npm run seed               # seed India/INR region, Pune Showroom, categories & sample products
```

## Architecture

### Backend (`backend/`)

- `medusa-config.ts`: registers PostgreSQL (`DATABASE_URL`), CORS, Medusa Admin (`/app`), and custom modules:
  - `src/modules/razorpay/`: `AbstractPaymentProvider` (`id: "razorpay"`, provider ID `pp_razorpay_razorpay`) creating Razorpay orders in paise and verifying HMAC-SHA256 signatures in `authorizePayment`.
  - `src/modules/contact/`: DML model `ContactMessage` + `ContactModuleService`.
  - `src/modules/wishlist/`: DML model `WishlistItem` + `WishlistModuleService`.
- Custom API routes (`src/api/`):
  - `POST /store/contact` — public inquiry submission.
  - `GET /admin/contact`, `PATCH /admin/contact/[id]`, `DELETE /admin/contact/[id]` — admin inquiry management.
  - `GET/POST /store/wishlist`, `DELETE /store/wishlist/[product_id]` — customer-authenticated wishlist endpoints (`src/api/middlewares.ts`).
- Admin Dashboard extensions (`src/admin/`):
  - `widgets/jewellery-details-widget.tsx` (`product.details.after`) — edits `product.metadata` (`metal`, `gemstone`, `weight_g`, `size`, `compare_at_inr`, `is_featured`).
  - `routes/contact/page.tsx` — adds **Contact Inquiries** to the Medusa Admin sidebar.
- `src/scripts/seed.ts`: seeds India (`INR`) region, Pune Showroom stock location, complimentary insured shipping option, publishable API key, categories, and sample One Gram Gold & Premium Imitation jewellery pieces.

### Storefront (`storefront/`)

- `src/lib/medusa.ts`: `@medusajs/js-sdk` client + `medusaFetch()` helper (injects `x-publishable-api-key` and optional `Authorization: Bearer <token>`).
- `src/lib/api.ts`: public catalog reads from Medusa Store API (`/store/products`, `/store/product-categories`), mapping Medusa products + `metadata` + `variants[0].calculated_price` to the UI `Product` shape in `src/components/types.ts`.
- `src/lib/auth.ts`: customer auth (`signIn`, `signUp`, `signOut`, `useAuth`, `forgotPassword`, `confirmForgotPassword`) backed by `/api/v1/auth/*` BFF routes storing the Medusa JWT in the `sanshubh_medusa_token` `httpOnly` cookie.
- `src/app/api/v1/*`: Next.js BFF routes proxying account (`/v1/me`, `/v1/me/addresses`), checkout/orders (`/v1/orders`, `/v1/payments/create-order`, `/v1/payments/verify`), wishlist (`/v1/wishlist`), and contact (`/v1/contact`) to Medusa v2 Store APIs.
- Order pricing is always computed server-side by Medusa Carts — never trust client-submitted prices.

## Conventions and traps

- **Money is integer whole INR rupees** in Medusa v2 and the storefront UI; only Razorpay payloads use paise (`amount * 100`).
- **Design language** lives in `storefront/DESIGN_SYSTEM.md`: cream/forest palette, Playfair Display for headings at weight 500, Inter for body, radii limited to `rounded-sm` and `rounded-full`.
- **`storefront/src/app/page.tsx`** is the client's bespoke homepage design. Leave it alone unless asked.
- Icons in storefront come from `@phosphor-icons/react`; Admin UI extensions use `@medusajs/ui` and `@medusajs/icons`.
- `.env`, `.env.*` (except `.env.example`), and `razorpay_*_api_keys_*.csv` are gitignored. Check before `git add -A`.
