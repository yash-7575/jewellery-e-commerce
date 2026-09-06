# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

AARANYA is a jewellery storefront plus an admin panel, running on Vercel with Supabase
for Postgres, Auth, and Storage. Everything is one Next.js 15 App Router project: there is
no separate backend service. An earlier AWS Lambda/DynamoDB/Cognito backend was removed
(commit `d4c9f50` in history); see `AWS-DECOMMISSION.md`, as those cloud resources may
still exist in the client's AWS account.

## Commands

```bash
npm run dev      # next dev
npm run build    # the only gate: must exit 0
npx tsc --noEmit # faster typecheck while iterating
```

No lint script, no test suite. `npm run build` typechecks and prerenders, which is what
catches regressions here.

Schema changes go through the Supabase MCP server (`apply_migration`) **and** a matching
file in `supabase/migrations/`. Keep the two in step; the directory is the readable record
of a schema that actually lives in the hosted project.

## Architecture

### Data flow

Three different Supabase clients, and picking the wrong one is the usual bug:

| Module | Client | Use for |
|---|---|---|
| `src/lib/supabase/public.ts` | anon key, no cookies | the public catalog. Works in Server **and** Client Components, which is why `lib/api.ts` can be imported from either side. Wraps fetch with `next.revalidate = 60`. |
| `src/lib/supabase/server.ts` → `createClient()` | cookie-bound session | Server Components, Server Actions, route handlers. RLS applies as the signed-in user. |
| `src/lib/supabase/server.ts` → `createAdminClient()` | service role, bypasses RLS | one place only: settling a payment whose Razorpay signature already verified. |
| `src/lib/supabase/client.ts` | browser session | Client Components: auth calls and direct-to-Storage image uploads. |

`src/lib/api.ts` is the storefront's read layer. It maps DB rows (`price_inr`,
`weight_g`, `metal: "22k-gold"`) to the UI `Product` type in `src/components/types.ts`
(`priceInr`, `weightGrams`, `metal: "22k gold"`). Components consume the UI shape; never
hand them a raw row.

### Route handlers keep the old REST surface

`src/app/api/v1/*` reimplements the paths the account pages already called (`/v1/me`,
`/v1/me/addresses`, `/v1/orders`, `/v1/wishlist`, `/v1/contact`, `/v1/payments/*`) so
those pages did not need rewriting during the migration. `NEXT_PUBLIC_API_BASE_URL` is
`/api`, and `getJsonAuth` in `src/lib/auth.ts` prefixes `/api`. Response shapes are
mapped in `src/lib/api-shapes.ts`, including DB status `PENDING` → UI `PENDING_PAYMENT`
and `PACKED` → `PROCESSING`.

Order creation recomputes every line price from the `products` table rather than trusting
the posted cart. Keep it that way.

### Auth and the admin gate

`src/lib/auth.ts` wraps Supabase Auth and keeps the export names the storefront pages
already used (`signIn`, `signUp`, `useAuth`, `fetchWithAuth`, `getJsonAuth`). Sessions are
cookies, so same-origin `/api` calls are authenticated without a bearer header.

Admin is a `role` column on `public.profiles`, set on signup by `handle_new_user()` from
the `admin_allowlist` table. `src/middleware.ts` redirects non-admins away from `/admin`,
and `requireAdmin()` in `src/lib/admin.ts` guards each admin page, but **RLS is the real
boundary**: every catalog write is gated by `public.is_admin()` in Postgres.

`is_admin()` is executable by `authenticated` only. Anonymous read policies must therefore
never reference it, which is why `products`/`categories` have separate anon and
authenticated select policies. A policy that calls it for `anon` fails the whole query
with `permission denied for function is_admin`.

### Admin panel

`src/app/admin/(shell)/` holds the authenticated pages behind a shared chrome;
`/admin/login` sits outside that group so it renders without the shell. Writes are Server
Actions in `products/actions.ts`, `orders/actions.ts`, `messages/actions.ts`, each ending
in `revalidatePath` calls for the storefront routes that show catalog data.

Product images upload from the browser straight to the `product-images` bucket and are
stored on the row as an ordered `images` jsonb array of `{ url, path, alt }`. The first
entry is the cover. `path` is what makes deletion possible, so preserve it.

`src/lib/format.ts` holds `formatInr` / `formatDate` / `slugify` because Client Components
import them; `src/lib/admin.ts` imports `next/headers` and must stay server-only.

## Conventions and traps

- **Money is integer whole rupees** everywhere except the Razorpay payloads, which are
  paise. `create-order` returns `amount` already in paise for the checkout SDK.
- **Design language** lives in `DESIGN_SYSTEM.md`: cream/forest palette, Playfair for
  headings at weight 500, Inter for body, radii limited to `rounded-sm` and
  `rounded-full`. The admin panel deliberately reuses it rather than importing a
  dashboard framework. Its §8 checklist predates the Next.js port and describes CDN
  Tailwind; take the visual rules from it, not the mechanics.
- **`src/app/page.tsx` is the client's own homepage design**, ported from
  `index.html.reference`. It does not use `SiteHeader`/`SiteFooter`. Leave it alone unless
  asked.
- Icons come from `@phosphor-icons/react`; the server-side variant is
  `@phosphor-icons/react/dist/ssr`.
- `.env`, and any `razorpay_*_api_keys_*.csv`, are gitignored. Check before `git add -A`.
