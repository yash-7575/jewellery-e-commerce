# SanShubh Alankar — Project & Engineering Report

> **Date:** November 30, 2026  
> **Brand:** SanShubh Alankar (`@sanshubh_alankar`) — Pune, Maharashtra, India  
> **Tagline:** *Beauty That Sparkles, Elegance That Lasts*  
> **Repository:** `https://github.com/yash-7575/jewellery-e-commerce`

---

## 1. Executive Summary

This project delivers a complete, production-structured e-commerce platform for **SanShubh Alankar**, a Pune-based jewellery brand specializing in **One Gram Gold & Premium Imitation Jewellery** across Bridal, Antique, and Daily Wear collections (priced ₹399–₹2,499).

The platform was migrated from a legacy single-app Next.js + custom Supabase admin prototype into a scalable **Medusa v2 commerce backend + Next.js 15 App Router storefront** monorepo backed by **Supabase PostgreSQL** and **Razorpay** payments.

---

## 2. Technology Stack & Architectural Decisions

| Layer | Technology | Rationale |
|---|---|---|
| **Commerce Engine** | Medusa v2 (`@medusajs/medusa@2.13.1`) | Modular commerce core (Products, Variants, INR Pricing, Carts, Orders, Customers, Fulfillment, Regions) with built-in workflows & Admin Dashboard |
| **Admin Panel** | Medusa Admin Dashboard (`/app`) + `@medusajs/ui` | Eliminates maintenance of bespoke admin CRUD pages while supporting custom React widgets & sidebar routes |
| **Storefront** | Next.js 15 (App Router, React 19, Tailwind CSS 3) | Fast server-rendered catalog pages (`force-dynamic`), clean BFF API layer, and editorial cream-and-forest luxury UI |
| **Database** | Supabase PostgreSQL (`ap-south-1`, Supavisor Session Pooler) | Managed Postgres 17 with MikroORM migrations (136 tables) and a dedicated `medusa_admin` DB role |
| **Payments** | Custom Medusa Razorpay Provider (`razorpay` SDK) | Supports INR UPI/Cards/NetBanking with server-side HMAC-SHA256 signature verification |
| **Dependency Isolation** | Root `npm --prefix` orchestration (separate `node_modules`) | Prevents React 18 (Medusa Admin Vite bundle) and React 19 (Next.js 15 App Router) workspace hoisting conflicts |

---

## 3. Delivered Features & Inventory

### 3.1 Catalog & Media (14 Seeded Products across 5 Categories)
Seeded idempotently via `npm run seed` (`backend/src/scripts/seed.ts`) with 24 local high-resolution jewellery photographs (`storefront/public/images/` + `storefront/public/images/catalog/`):

| Category | Products | Price Range (INR) |
|---|---|---|
| **Rings** | Surya Solitaire Ring, Neelam Hibiscus Ring, Vana Emerald Cluster Ring | ₹449 – ₹549 |
| **Earrings** | Genda Jhumka, Champa Lily Drops, Nizam Pearl Drops | ₹429 – ₹499 |
| **Bangles** | Mogra Bangle, Thar Gold Kada, Zaveri Diamond Bracelet | ₹549 – ₹799 |
| **Necklaces** | Sutra Handwoven Chain, Polki Reverie Necklace | ₹399 – ₹1,299 |
| **Bridal** | Ananta Eternity Band, Kamal Ruby Haar, Rajwada Kundan Choker | ₹499 – ₹2,499 |

Every product includes multi-image gallery photography, selectable `sizes`, `weight_g`, `metal` (`1g-gold`, `antique-gold`, `rose-gold`, `american-diamond`, `oxidised-silver`), and `gemstone` metadata.

### 3.2 Storefront Capabilities
- **Homepage (`/`)**: Editorial hero, featured collections, best-sellers with ₹499–₹1,899 pricing, Pune brand story, `@sanshubh_alankar` gallery, testimonials, and full navigation wiring.
- **Shop & Category Pages (`/shop`, `/shop/[category]`)**: Live Medusa rendering, sidebar filters (category, finish/metal, gemstone, INR price range), sorting (newest, price low/high, popularity), and one-click **Add to bag** on every card.
- **Product Detail (`/product/[slug]`)**: Interactive multi-image gallery, size selector, quantity stepper, working **Add to bag** (with inline confirmation & `View bag →` link), **Add to wishlist**, and related pieces.
- **Cart (`/cart`) & Live Header Badge**: Instant same-tab state sync via `sanshubh:cart-change`, quantity updates, and subtotal calculation.
- **Checkout (`/checkout`) & Order Confirmation (`/order/[id]`)**: Multi-step address → Razorpay payment → server-side HMAC verification → finalized Medusa Order.
- **Wishlist (`/wishlist`)**: Works seamlessly for both signed-in customers (persisted in Medusa `/store/wishlist`) and guests (`localStorage` hydrated against live Medusa catalog).
- **Customer Account (`/account`, `/login`, `/signup`, `/forgot-password`, `/reset-password`)**: Profile, saved addresses, and order history backed by Medusa Customer APIs.
- **Marketing & Support Pages**: `/about`, `/contact`, `/faq`, `/care-guide`, `/shipping-returns` tailored for SanShubh Alankar (Pune, One Gram Gold & Imitation Jewellery care, pan-India shipping).

### 3.3 Admin Dashboard Capabilities (`/app`)
- Complete Medusa v2 Admin Dashboard for catalog, orders, customers, promotions, and API keys.
- **SanShubh Alankar Jewellery Specifications Widget**: Edit finish/metal, gemstone, weight, size, compare-at price, and featured flag directly on every Product page.
- **Contact Inquiries Page**: Dedicated sidebar route to read, mark read/unread, and delete customer notes submitted via `/contact`.

---

## 4. Security & Data Integrity

1. **Server-Side Pricing**: Checkout creates a Medusa Cart from variant IDs; the browser never controls order totals.
2. **Payment Signature Verification**: Razorpay payments are verified server-side via `HMAC-SHA256` with `crypto.timingSafeEqual` inside `RazorpayPaymentProviderService.authorizePayment`.
3. **Secure Sessions**: Customer JWTs are stored exclusively in `httpOnly`, `SameSite=Lax` cookies (`sanshubh_medusa_token`), never exposed to client JavaScript.
4. **Secret Hygiene**: `.env`, `backend/.env`, `storefront/.env.local`, and `razorpay_*_api_keys_*.csv` are gitignored and excluded from Git history.
5. **Least-Privilege DB Access**: Medusa connects via a dedicated `medusa_admin` PostgreSQL role rather than altering the Supabase `postgres` superuser password.

---

## 5. Verification & Build Audit

| Check | Scope | Status |
|---|---|---|
| `npm run typecheck:backend` | Medusa server, modules, API routes, seed | Passed (exit 0) |
| `tsc -p backend/src/admin/tsconfig.json --noEmit` | Admin Dashboard widgets & routes | Passed (exit 0) |
| `npm run typecheck:storefront` | Next.js pages, components, BFF routes | Passed (exit 0) |
| `npm run build:backend` | Medusa server + Vite Admin Dashboard bundle | Passed (exit 0) |
| `npm run build:storefront` | Next.js 15 production build (33 static + dynamic + 15 API routes) | Passed (exit 0) |
| `npm run db:migrate` | 136 tables migrated in Supabase (`whzjuewzhyvgpdjhskrz`) | Passed (exit 0) |
| `npm run seed` | 14 products, 5 categories, 1 India/INR region, ₹399–₹2,499 prices verified in `public.price` | Passed (exit 0) |

---

## 6. Recommended Next Steps for Production

1. **Production Deployment**: Deploy `backend/` to Railway / Render / Fly.io (with Redis for production event bus & locking) and `storefront/` to Vercel, pointing `NEXT_PUBLIC_MEDUSA_BACKEND_URL` to the deployed backend URL.
2. **Media Storage**: Configure `@medusajs/file-s3` (or Supabase Storage S3 compatibility) in `backend/medusa-config.ts` so product images uploaded through Medusa Admin persist across container restarts.
3. **Live Razorpay Keys & Webhooks**: Switch `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` from test mode to live keys and register the Medusa webhook endpoint (`/hooks/payment/razorpay_razorpay`) in the Razorpay Dashboard.
4. **Notifications**: Add a Medusa Notification Provider (Resend / SendGrid / WhatsApp Business API) for order confirmations and password reset emails.
