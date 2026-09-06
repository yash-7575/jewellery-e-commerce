# AARANYA — Fine Jewellery E-commerce

## Overview

AARANYA is a Next.js 15 storefront for a Jaipur jewellery house, running on **Vercel**
with **Supabase** for the database, authentication, and product image storage. The
homepage was designed by the client and is ported verbatim; everything else, including
the admin panel, is built here.

The shop owner manages the catalog from `/admin`: adding pieces, uploading photographs
from a phone, writing descriptions, setting prices and stock, and following orders.

## Tech stack

- **Frontend** Next.js 15 (App Router, React Server Components), React 19, TypeScript, Tailwind CSS 3.4
- **Fonts** Playfair Display + Inter via `next/font`
- **Backend** Next.js route handlers and Server Actions, deployed as Vercel Functions
- **Database** Supabase Postgres with row level security on every table
- **Auth** Supabase Auth (email and password)
- **Images** Supabase Storage, public `product-images` bucket
- **Payments** Razorpay (test mode)
- **Icons** Phosphor

There is no AWS in the running system. If your account still holds the old Lambda and
DynamoDB stack, see [AWS-DECOMMISSION.md](AWS-DECOMMISSION.md).

## Quickstart

```bash
npm install
cp .env.example .env   # fill in the values below
npm run dev            # http://localhost:3000
```

`npm run build` must exit 0; it is the only build gate in the project.

## Environment variables

| Variable | Where it comes from | Exposed to the browser |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | same page, the publishable key | yes |
| `SUPABASE_SERVICE_ROLE_KEY` | same page, the `service_role` key | **no** |
| `RAZORPAY_KEY_ID` | Razorpay dashboard | no |
| `RAZORPAY_KEY_SECRET` | Razorpay dashboard | no |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | same key id, handed to the checkout SDK | yes |
| `NEXT_PUBLIC_API_BASE_URL` | always `/api` | yes |

`SUPABASE_SERVICE_ROLE_KEY` is used in exactly one place: settling an order after its
Razorpay signature has been verified server-side. Everything else runs through row level
security as the signed-in user.

## The admin panel

`/admin` is the atelier desk. It is mobile-first: a bottom tab bar on phones, a rail on
desktop, product cards on small screens and a table on large ones.

| Route | What it does |
|---|---|
| `/admin/login` | Email and password sign in |
| `/admin` | Counts, recent orders, pieces running low on stock |
| `/admin/products` | Search and filter the collection |
| `/admin/products/new` | Add a piece |
| `/admin/products/[id]` | Edit photographs, copy, price, stock, visibility |
| `/admin/orders` | Every order, with address and a fulfilment status |
| `/admin/messages` | Contact form enquiries |

Photographs upload straight from the browser to Supabase Storage. The first image is the
cover; use the arrows to reorder and the text box under each to write alt text. Saving a
piece revalidates the storefront, so changes appear immediately.

### Giving someone admin access

Access is a `role` column on `public.profiles`. There are two ways in.

**Allowlist, before they sign up.** Add the email, then have them register at `/signup`
and confirm the email. They become an admin automatically.

```sql
insert into public.admin_allowlist (email, note)
values ('owner@aaranya.in', 'Shop owner');
```

**Promote an account that already exists.**

```sql
update public.profiles set role = 'admin' where email = 'owner@aaranya.in';
```

Run either in the Supabase dashboard under SQL Editor. To create the account without the
signup page, use Authentication → Users → Add user and set a password there.

Removing access is the reverse: `update public.profiles set role = 'customer' where email = '...'`.

## Database

Migrations live in [`supabase/migrations`](supabase/migrations) and are already applied to
the project. Tables: `profiles`, `admin_allowlist`, `categories`, `products`, `orders`,
`order_items`, `addresses`, `wishlist_items`, `contact_messages`.

Row level security is on for all of them:

- The catalog is world-readable while `is_active` is true, writable only by admins.
- Customers read and write only their own orders, addresses, and wishlist.
- Order status is admin-only, so nobody can mark their own order paid or shipped.
- Anyone can post a contact message, only admins can read them.
- Payment settlement is the one path that bypasses RLS, and only after the Razorpay
  HMAC signature has been checked in `src/app/api/v1/payments/verify/route.ts`.

## Deploying to Vercel

```bash
vercel login
vercel link
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add RAZORPAY_KEY_ID production
vercel env add RAZORPAY_KEY_SECRET production
vercel env add NEXT_PUBLIC_RAZORPAY_KEY_ID production
vercel env add NEXT_PUBLIC_API_BASE_URL production   # value: /api
vercel deploy --prod
```

After the first deploy, set the Supabase redirect URLs so confirmation and password reset
emails point at the live site: Supabase → Authentication → URL Configuration → Site URL
`https://your-domain`, plus `https://your-domain/auth/callback` and
`https://your-domain/reset-password` under Redirect URLs.

## Razorpay

Currently in **test mode**. To go live, replace `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`,
and `NEXT_PUBLIC_RAZORPAY_KEY_ID` with live keys in the Vercel project settings and
redeploy. Amounts are stored in whole rupees and converted to paise only when talking to
Razorpay.

## Storefront pages

`/` `/shop` `/shop/[category]` `/product/[slug]` `/search` `/cart` `/checkout`
`/order/[id]` `/wishlist` `/login` `/signup` `/forgot-password` `/reset-password`
`/account` (+ `/orders` `/addresses` `/profile`) `/about` `/contact` `/faq`
`/shipping-returns` `/care-guide`

## Cost

Supabase free tier and Vercel Hobby cover this at boutique volume. The free Supabase
project pauses after a week without traffic; a live storefront keeps it awake.

## Docs

- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) — brand tokens and component patterns
- [AWS-DECOMMISSION.md](AWS-DECOMMISSION.md) — shutting down the previous backend
- [CLAUDE.md](CLAUDE.md) — architecture notes for future work

## License

Private / client project.
