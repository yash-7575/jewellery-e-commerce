import type {
  Address,
  Category,
  Gemstone,
  Metal,
  Order,
  Product,
} from "@/components/types";
import type { CartItem } from "./cart";
import { publicClient } from "./supabase/public";
import type { ProductImage, ProductWithCategory } from "./supabase/types";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&h=1600&q=80";

/** DB stores hyphenated metal slugs; the UI type uses spaced labels. */
const METAL_MAP: Record<string, Metal> = {
  "22k-gold": "22k gold",
  silver: "silver",
  "rose-gold": "rose gold",
  platinum: "platinum",
};

const PRODUCT_COLUMNS =
  "id, slug, name, subtitle, short_description, long_description, metal, gemstone, weight_g, price_inr, compare_at_inr, stock, size, is_active, is_featured, images, rating_average, rating_count, tags, popularity, attributes, created_at, updated_at, category_id, categories ( id, slug, name )";

const imageUrls = (images: ProductImage[] | null): string[] => {
  const urls = (images ?? []).map((image) => image?.url).filter(Boolean);
  return urls.length > 0 ? urls : [FALLBACK_IMAGE];
};

const mapProduct = (row: ProductWithCategory): Product => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  category: row.categories?.slug ?? "",
  metal: METAL_MAP[row.metal] ?? "22k gold",
  gemstone: (row.gemstone ?? "none") as Gemstone,
  weightGrams: Number(row.weight_g ?? 0),
  priceInr: row.price_inr,
  compareAtInr: row.compare_at_inr ?? undefined,
  stock: row.stock,
  shortDescription: row.subtitle ?? row.short_description ?? "",
  longDescription: row.long_description ?? row.short_description ?? "",
  images: imageUrls(row.images),
  createdAt: row.created_at,
  popularity: row.popularity,
  attributes: {
    ...row.attributes,
    categoryName: row.categories?.name,
    size: row.size,
    isFeatured: row.is_featured,
    tags: row.tags,
    rating: { average: Number(row.rating_average), count: row.rating_count },
  },
});

/* ------------------------------------------------------------------ *
 * Catalog reads (public, no session required)                          *
 * ------------------------------------------------------------------ */

export async function getAllProducts(): Promise<Product[]> {
  const { data, error } = await publicClient
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Could not load products: ${error.message}`);
  return ((data ?? []) as unknown as ProductWithCategory[]).map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await publicClient
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) return null;
  return mapProduct(data as unknown as ProductWithCategory);
}

export async function getRelatedProducts(
  category: string,
  excludeId?: string,
): Promise<Product[]> {
  const { data: categoryRow } = await publicClient
    .from("categories")
    .select("id")
    .eq("slug", category)
    .maybeSingle();

  if (!categoryRow) return [];

  const { data, error } = await publicClient
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("category_id", categoryRow.id)
    .eq("is_active", true)
    .limit(8);

  if (error) return [];
  return ((data ?? []) as unknown as ProductWithCategory[])
    .map(mapProduct)
    .filter((product) => product.id !== excludeId)
    .slice(0, 4);
}

export async function getAllCategories(): Promise<Category[]> {
  const { data, error } = await publicClient
    .from("categories")
    .select("id, slug, name, image_url, display_order, products(count)")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) throw new Error(`Could not load categories: ${error.message}`);

  return (data ?? []).map((row) => {
    const counts = row.products as unknown as Array<{ count: number }> | null;
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      imageUrl: row.image_url ?? undefined,
      displayOrder: row.display_order,
      productCount: counts?.[0]?.count ?? 0,
    };
  });
}

export async function searchProducts(q: string): Promise<Product[]> {
  const term = q.trim();
  if (term.length < 2) return [];

  const pattern = `%${term.replace(/[%_]/g, "")}%`;
  const { data, error } = await publicClient
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_active", true)
    .or(
      `name.ilike.${pattern},subtitle.ilike.${pattern},short_description.ilike.${pattern}`,
    )
    .limit(24);

  if (error) return [];
  return ((data ?? []) as unknown as ProductWithCategory[]).map(mapProduct);
}

/* ------------------------------------------------------------------ *
 * Orders and payments (session cookie carries the identity)            *
 * ------------------------------------------------------------------ */

const postJson = async <T>(path: string, body: unknown): Promise<T> => {
  const response = await fetch(`/api${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "same-origin",
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    throw new Error(
      detail?.error?.message ?? `AARANYA API ${path} responded ${response.status}`,
    );
  }
  return (await response.json()) as T;
};

export interface CreateOrderBody {
  items: CartItem[];
  shippingAddress: Address;
  email: string;
}

export async function createOrder(body: CreateOrderBody): Promise<Order> {
  return postJson<Order>("/v1/orders", body);
}

export interface RazorpayOrder {
  razorpay_order_id: string;
  amount: number;
  currency: string;
  key_id: string;
}

export async function createRazorpayOrder(orderId: string): Promise<RazorpayOrder> {
  return postJson<RazorpayOrder>("/v1/payments/create-order", { orderId });
}

export interface VerifyRazorpayPaymentBody {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  orderId: string;
}

export async function verifyRazorpayPayment(
  body: VerifyRazorpayPaymentBody,
): Promise<{ paid: boolean }> {
  const result = await postJson<{ paid?: boolean; status?: string }>(
    "/v1/payments/verify",
    body,
  );
  return { paid: result.paid ?? result.status === "PAID" };
}

export async function getOrderById(id: string): Promise<Order> {
  const response = await fetch(`/api/v1/orders/${encodeURIComponent(id)}`, {
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`AARANYA API /v1/orders/${id} responded ${response.status}`);
  }
  return (await response.json()) as Order;
}

