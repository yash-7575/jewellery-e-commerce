# SanShubh Alankar — System Architecture

> **Brand:** SanShubh Alankar (`@sanshubh_alankar`, Pune, India) — One Gram Gold & Premium Imitation Jewellery (Bridal, Antique & Daily Wear)  
> **Stack:** Medusa v2 (`backend/`) · Next.js 15 App Router (`storefront/`) · Supabase PostgreSQL · Razorpay

---

## 1. High-Level System Topology

The repository is organized as a two-app monorepo with isolated `node_modules` (via `npm --prefix` scripts in root `package.json`) so Medusa Admin's React 18 + Vite toolchain and Next.js 15's React 19 App Router never collide.

```mermaid
flowchart TB
  subgraph Browser["Client Browser"]
    SF["Storefront UI\nNext.js 15 (:3000)"]
    ADM["Medusa Admin Dashboard\nVite + React 18 (:9000/app)"]
    RZP_JS["Razorpay Checkout.js\n(Browser Payment Modal)"]
  end

  subgraph Storefront["storefront/ (Next.js 15 App Router)"]
    PAGES["RSC & Client Pages\n/, /shop, /product/[slug], /cart,\n/checkout, /wishlist, /account, /contact"]
    BFF["/api/v1/* BFF Route Handlers\n(httpOnly JWT cookie proxy)"]
    SDK["src/lib/medusa.ts & api.ts\n(@medusajs/js-sdk + medusaFetch)"]
  end

  subgraph Backend["backend/ (Medusa v2 · :9000)"]
    STORE_API["Medusa Store API (/store/*)"]
    ADMIN_API["Medusa Admin API (/admin/*)"]
    AUTH_API["Medusa Auth (/auth/customer/emailpass)"]
    CORE["Medusa Core Modules\nProduct · Pricing · Cart · Order\nCustomer · Region · Fulfillment · Inventory"]
    CUSTOM["Custom Modules\n• razorpay (AbstractPaymentProvider)\n• contact (ContactMessage DML)\n• wishlist (WishlistItem DML)"]
    ADMIN_EXT["Admin UI Extensions\n• Jewellery Specifications Widget\n• Contact Inquiries Sidebar Page"]
  end

  subgraph Infra["Managed Services"]
    DB[("Supabase PostgreSQL\nSupavisor Session Pooler (:5432)\n136 tables in public schema")]
    RZP_API["Razorpay Orders & Payments API"]
  end

  SF --> PAGES
  PAGES --> SDK --> STORE_API
  PAGES --> BFF
  BFF --> STORE_API
  BFF --> AUTH_API
  SF <--> RZP_JS
  RZP_JS <--> RZP_API

  ADM --> ADMIN_API
  ADMIN_EXT -.-> ADM

  STORE_API --> CORE
  STORE_API --> CUSTOM
  ADMIN_API --> CORE
  ADMIN_API --> CUSTOM

  CORE --> DB
  CUSTOM --> DB
  CUSTOM <--> RZP_API
```

---

## 2. End-to-End User Flows

### 2.1 Shopping, Cart & Razorpay Checkout Flow

All prices are computed server-side by Medusa Carts — client-submitted prices are never trusted.

```mermaid
sequenceDiagram
  actor Customer
  participant UI as Next.js Storefront
  participant BFF as Next.js /api/v1/*
  participant Medusa as Medusa v2 Backend
  participant RZP as Razorpay API
  participant DB as Supabase PostgreSQL

  Customer->>UI: Browse /shop or /product/[slug]
  UI->>Medusa: GET /store/products?region_id=reg_in (x-publishable-api-key)
  Medusa->>DB: Query products, variants, INR prices & metadata
  DB-->>UI: Render product cards & gallery

  Customer->>UI: Click "Add to bag" (size + qty)
  UI->>UI: Save to localStorage ("sanshubh_cart") + emit "sanshubh:cart-change" (live header badge)

  Customer->>UI: Enter Pune/India shipping address on /checkout
  UI->>BFF: POST /api/v1/orders { items, shippingAddress, email }
  BFF->>Medusa: POST /store/carts (resolve variant_ids, attach shipping method)
  Medusa->>DB: Persist Medusa Cart with server-computed INR total
  BFF-->>UI: { orderId: cart.id, total }

  UI->>BFF: POST /api/v1/payments/create-order { orderId: cart.id }
  BFF->>Medusa: POST /store/payment-collections + /payment-sessions (pp_razorpay_razorpay)
  Medusa->>RZP: orders.create({ amount: total * 100 paise, currency: "INR" })
  RZP-->>UI: { razorpay_order_id, amount, key_id }

  Customer->>RZP: Complete UPI / Card / NetBanking in Razorpay modal
  RZP-->>UI: { razorpay_order_id, razorpay_payment_id, razorpay_signature }

  UI->>BFF: POST /api/v1/payments/verify { cartId, razorpay_* }
  BFF->>Medusa: Update payment session data + POST /store/carts/:id/complete
  Medusa->>Medusa: RazorpayPaymentProvider.authorizePayment() verifies HMAC-SHA256
  Medusa->>DB: Convert Cart → Paid Medusa Order
  BFF-->>UI: { paid: true, orderId: order.id }
  UI->>Customer: Clear bag & redirect to /order/:orderId
```

### 2.2 Customer Authentication & Session Architecture

- **Login / Register**: `POST /api/v1/auth/login` and `POST /api/v1/auth/register` authenticate against Medusa's `/auth/customer/emailpass` and store the resulting Medusa customer JWT inside an **`httpOnly`, `SameSite=Lax` cookie** (`sanshubh_medusa_token`).
- **Protected Routes**: `storefront/src/middleware.ts` checks for `sanshubh_medusa_token` on `/account/*` and redirects unauthenticated visitors to `/login?next=...`.
- **Same-Tab Sync**: `storefront/src/lib/auth.ts` dispatches `sanshubh:auth-change` so `useAuth()` updates across components immediately.

### 2.3 Wishlist Flow (Guest + Signed-In)

- **Guests**: `useWishlist()` (`storefront/src/lib/wishlist.ts`) stores product IDs in `localStorage` (`sanshubh_wishlist`) and broadcasts `sanshubh:wishlist-change`. `/wishlist` hydrates saved IDs against `getAllProducts()` from Medusa.
- **Signed-In Customers**: `useWishlist()` also calls `POST /api/v1/wishlist` and `DELETE /api/v1/wishlist/[productId]`, which proxy to Medusa's customer-authenticated `/store/wishlist` module persisted in PostgreSQL.

### 2.4 Contact Inquiry Flow

- Visitors submit the form on `/contact` → `POST /api/v1/contact` → `POST /store/contact` → `ContactModuleService` persists to `public.contact_message`.
- Store owners open **Medusa Admin (`/app`) → Contact Inquiries** to view, toggle read/unread (`PATCH /admin/contact/:id`), or delete (`DELETE /admin/contact/:id`) messages.

---

## 3. Database Architecture (Supabase PostgreSQL)

- **Host**: Hosted Supabase PostgreSQL (`ap-south-1`, project `whzjuewzhyvgpdjhskrz`) connected via **Supavisor Session Pooler** (`aws-0-ap-south-1.pooler.supabase.com:5432`) with `DATABASE_SSL=true`.
- **Dedicated Role**: `medusa_admin` role with full privileges on `public` (keeping the default `postgres` superuser password untouched).
- **ORM & Migrations**: MikroORM (`@mikro-orm/postgresql@6.4.16`) managed via `npm run db:migrate`.
- **Schema Composition (136 tables in `public`)**:
  - **Medusa v2 Core Tables**: `product`, `product_variant`, `product_category`, `price_set`, `price`, `region`, `sales_channel`, `stock_location`, `shipping_option`, `cart`, `cart_line_item`, `payment_collection`, `payment_session`, `order`, `customer`, `customer_address`, `api_key`, `user`, `auth_identity`, etc.
  - **Medusa Module Link Tables**: `product_variant_price_set`, `product_sales_channel`, `region_payment_provider`, `cart_payment_collection`, `order_payment_collection`, etc.
  - **Custom Module Tables**:
    - `public.contact_message` (`id`, `name`, `email`, `phone`, `subject`, `message`, `is_read`, `created_at`, `updated_at`, `deleted_at`)
    - `public.wishlist_item` (`id`, `customer_id`, `product_id`, `created_at`, `updated_at`, `deleted_at`)

```mermaid
erDiagram
  PRODUCT ||--o{ PRODUCT_VARIANT : "has variants"
  PRODUCT }o--o{ PRODUCT_CATEGORY : "categorized in"
  PRODUCT_VARIANT ||--|| PRICE : "priced in INR"
  CUSTOMER ||--o{ CUSTOMER_ADDRESS : "saves"
  CUSTOMER ||--o{ ORDER : "places"
  CUSTOMER ||--o{ WISHLIST_ITEM : "saves"
  PRODUCT ||--o{ WISHLIST_ITEM : "referenced by"
  CART ||--|| PAYMENT_COLLECTION : "paid via"
  PAYMENT_COLLECTION ||--o{ PAYMENT_SESSION : "pp_razorpay_razorpay"
  CART ||--o| ORDER : "completes into"
  CONTACT_MESSAGE {
    text id PK
    text name
    text email
    text phone
    text subject
    text message
    boolean is_read
  }
```

### Product Metadata Convention
Jewellery-specific attributes live in `product.metadata` (editable from Medusa Admin via `JewelleryDetailsWidget`):

| Key | Example | Description |
|---|---|---|
| `metal` | `"1g-gold"`, `"antique-gold"`, `"rose-gold"`, `"american-diamond"`, `"oxidised-silver"` | Finish / plating category |
| `gemstone` | `"polki"`, `"diamond"`, `"emerald"`, `"ruby"`, `"pearl"`, `"none"` | Stone type |
| `weight_g` | `18.4` | Approximate weight in grams |
| `size` / `sizes` | `"2.4"` / `["2.2", "2.4", "2.6", "2.8"]` | Default size & selectable sizes |
| `compare_at_inr` | `649` | Optional MRP / strike-through price in INR |
| `is_featured` | `true` | Featured showcase flag |
| `popularity` | `98` | Sort weight for "Popular" ordering |

---

## 4. API Reference

### 4.1 Storefront BFF Routes (`storefront/src/app/api/v1/*`)

| Method & Path | Auth | Medusa Upstream | Purpose |
|---|---|---|---|
| `POST /api/v1/auth/register` | Public | `/auth/customer/emailpass/register`, `/store/customers` | Register customer & set `httpOnly` JWT cookie |
| `POST /api/v1/auth/login` | Public | `/auth/customer/emailpass`, `/store/customers/me` | Authenticate customer & set `httpOnly` cookie |
| `POST /api/v1/auth/logout` | Public | — | Clear session cookie |
| `GET /api/v1/auth/me` | Cookie | `/store/customers/me` | Return current session user or `null` |
| `POST /api/v1/auth/reset-password` | Public | `/auth/customer/emailpass/reset-password`, `/update` | Request or confirm password reset |
| `GET/PATCH /api/v1/me` | Cookie | `/store/customers/me` | Read or update customer profile |
| `GET/POST /api/v1/me/addresses` | Cookie | `/store/customers/me/addresses` | List or create saved addresses |
| `PATCH/DELETE /api/v1/me/addresses/[id]` | Cookie | `/store/customers/me/addresses/:id` | Update or remove saved address |
| `GET/POST /api/v1/orders` | Cookie (GET) / Public (POST) | `/store/orders`, `/store/carts` | List customer orders / create Medusa checkout cart |
| `GET /api/v1/orders/[orderId]` | Cookie/Public | `/store/orders/:id` | Fetch finalized order details |
| `POST /api/v1/payments/create-order` | Public | `/store/payment-collections`, `/payment-sessions` | Initialize Razorpay payment session (`pp_razorpay_razorpay`) |
| `POST /api/v1/payments/verify` | Public | `/payment-sessions`, `/store/carts/:id/complete` | Verify Razorpay HMAC signature & complete order |
| `GET/POST /api/v1/wishlist` | Cookie | `/store/wishlist`, `/store/products` | List hydrated wishlist / add product |
| `DELETE /api/v1/wishlist/[productId]` | Cookie | `/store/wishlist/:product_id` | Remove product from wishlist |
| `POST /api/v1/contact` | Public | `/store/contact` | Submit customer inquiry |

### 4.2 Custom Medusa Backend Routes (`backend/src/api/*`)

| Method & Path | Middleware | Handler |
|---|---|---|
| `POST /store/contact` | Public Store API | Saves inquiry via `ContactModuleService` |
| `GET /admin/contact` | Medusa Admin Auth | Lists all inquiries newest-first |
| `PATCH /admin/contact/[id]` | Medusa Admin Auth | Toggles `is_read` status |
| `DELETE /admin/contact/[id]` | Medusa Admin Auth | Deletes inquiry |
| `GET/POST /store/wishlist` | `authenticate("customer", ["session", "bearer"])` | Lists or adds customer wishlist items |
| `DELETE /store/wishlist/[product_id]` | `authenticate("customer", ["session", "bearer"])` | Deletes customer wishlist item |

---

## 5. Medusa Admin Dashboard (`/app`)

Served directly by `backend/` at `http://localhost:9000/app`, providing:
- Full **Products, Categories, Pricing (INR), Orders, Customers, Inventory, Promotions, Regions, and API Keys** management out of the box.
- **Custom Widget (`backend/src/admin/widgets/jewellery-details-widget.tsx`)**: Injected into `product.details.after` for editing One Gram Gold / Antique / AD / Rose Gold / Oxidised Silver finish, gemstone, weight, size, compare-at price, and featured toggle.
- **Custom Route (`backend/src/admin/routes/contact/page.tsx`)**: Adds **Contact Inquiries** to the Admin sidebar for managing storefront customer messages.

---

## 6. Razorpay Payment Integration

- **Provider ID**: `pp_razorpay_razorpay` (`backend/src/modules/razorpay/service.ts`).
- **Currency Units**: Medusa v2 and the storefront store whole INR rupees (`499`, `1899`, etc.); `initiatePayment()` and `refundPayment()` multiply by `100` to convert to Razorpay paise.
- **Signature Verification**: `authorizePayment()` computes `HMAC-SHA256(key_secret, "${razorpay_order_id}|${razorpay_payment_id}")` using `crypto.timingSafeEqual` before authorizing the payment session and allowing Medusa to complete the cart into an Order.
- **Webhook Support**: `getWebhookActionAndData()` handles `payment.captured` and `payment.authorized` events.
