/**
 * Row shapes for the AARANYA Postgres schema.
 * Hand-maintained: keep in step with the migrations in `supabase/migrations`.
 */

export type Metal = "22k-gold" | "silver" | "rose-gold" | "platinum";
export type Gemstone = "diamond" | "ruby" | "emerald" | "polki" | "none";

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

/** One entry of `products.images`. `path` is the storage object path, if uploaded. */
export interface ProductImage {
  url: string;
  path: string | null;
  alt: string | null;
}

export interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  category_id: string | null;
  short_description: string | null;
  long_description: string | null;
  metal: Metal;
  gemstone: Gemstone;
  weight_g: number | null;
  price_inr: number;
  compare_at_inr: number | null;
  stock: number;
  size: string | null;
  is_active: boolean;
  is_featured: boolean;
  images: ProductImage[];
  rating_average: number;
  rating_count: number;
  tags: string[];
  popularity: number;
  attributes: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

/** A product joined with its category, the shape every storefront query returns. */
export type ProductWithCategory = ProductRow & {
  categories: Pick<CategoryRow, "id" | "slug" | "name"> | null;
};

export interface ProfileRow {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  role: "customer" | "admin";
  created_at: string;
  updated_at: string;
}

export interface AddressRow {
  id: string;
  user_id: string;
  label: string | null;
  full_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  country: string;
  is_default: boolean;
  created_at: string;
}

export interface OrderRow {
  id: string;
  order_number: string;
  user_id: string | null;
  email: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  subtotal_inr: number;
  shipping_inr: number;
  total_inr: number;
  shipping_address: Record<string, unknown>;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string | null;
  slug: string | null;
  name: string;
  unit_price_inr: number;
  qty: number;
  line_total_inr: number;
  image_url: string | null;
  metal: string | null;
  size: string | null;
}

export interface ContactMessageRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}
