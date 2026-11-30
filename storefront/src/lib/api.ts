import type {
  Address,
  Category,
  Gemstone,
  Metal,
  Order,
  Product,
} from "@/components/types";
import type { CartItem } from "./cart";
import { medusaFetch } from "./medusa";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&h=1600&q=80";

const METAL_MAP: Record<string, Metal> = {
  "1g-gold": "one gram gold",
  "1g gold": "one gram gold",
  "one-gram-gold": "one gram gold",
  "one gram gold": "one gram gold",
  "antique-gold": "antique gold",
  "antique gold": "antique gold",
  "rose-gold": "rose gold",
  "rose gold": "rose gold",
  "american-diamond": "american diamond",
  "american diamond": "american diamond",
  "oxidised-silver": "oxidised silver",
  "oxidised silver": "oxidised silver",
  "oxidized-silver": "oxidised silver",
  "oxidized silver": "oxidised silver",
};

interface MedusaProductVariant {
  id: string;
  title?: string | null;
  inventory_quantity?: number | null;
  manage_inventory?: boolean;
  calculated_price?: {
    calculated_amount?: number | null;
    original_amount?: number | null;
  } | null;
  prices?: Array<{ amount: number; currency_code: string }>;
}

interface MedusaProduct {
  id: string;
  handle: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  thumbnail?: string | null;
  images?: Array<{ url: string }> | null;
  categories?: Array<{ id: string; handle: string; name: string }> | null;
  variants?: MedusaProductVariant[] | null;
  tags?: Array<{ value: string }> | null;
  metadata?: Record<string, unknown> | null;
  created_at?: string;
}

interface MedusaCategory {
  id: string;
  handle: string;
  name: string;
  rank?: number;
  metadata?: Record<string, unknown> | null;
  products?: Array<{ id: string }> | null;
}

interface MedusaRegion {
  id: string;
  currency_code: string;
}

let cachedRegionId: string | null = null;

async function getDefaultRegionId(): Promise<string | undefined> {
  if (cachedRegionId) return cachedRegionId;
  try {
    const { regions } = await medusaFetch<{ regions: MedusaRegion[] }>("/store/regions", {
      revalidate: 300,
    });
    const inr = regions.find((r) => r.currency_code?.toLowerCase() === "inr") ?? regions[0];
    cachedRegionId = inr?.id ?? null;
    return cachedRegionId ?? undefined;
  } catch {
    return undefined;
  }
}

const mapMedusaProduct = (p: MedusaProduct): Product => {
  const meta = (p.metadata ?? {}) as Record<string, unknown>;
  const primaryVariant = p.variants?.[0];
  const calcPrice = primaryVariant?.calculated_price?.calculated_amount;
  const rawPrice =
    primaryVariant?.prices?.find((pr) => pr.currency_code?.toLowerCase() === "inr")?.amount ??
    primaryVariant?.prices?.[0]?.amount;
  const priceInr = Number(calcPrice ?? rawPrice ?? meta.price_inr ?? 0);

  const compareAt =
    primaryVariant?.calculated_price?.original_amount &&
    primaryVariant.calculated_price.original_amount > priceInr
      ? Number(primaryVariant.calculated_price.original_amount)
      : meta.compare_at_inr
        ? Number(meta.compare_at_inr)
        : undefined;

  const images = [
    ...(p.thumbnail ? [p.thumbnail] : []),
    ...((p.images ?? []).map((img) => img.url).filter(Boolean) as string[]),
  ].filter((url, idx, arr) => arr.indexOf(url) === idx);

  const stock =
    primaryVariant?.manage_inventory === false
      ? 10
      : Number(primaryVariant?.inventory_quantity ?? meta.stock ?? 5);

  const metalKey = String(meta.metal ?? "1g-gold").toLowerCase();
  const primaryCategory = p.categories?.[0];

  return {
    id: p.id,
    slug: p.handle,
    name: p.title,
    category: primaryCategory?.handle ?? "",
    metal: METAL_MAP[metalKey] ?? "one gram gold",
    gemstone: (String(meta.gemstone ?? "none").toLowerCase() as Gemstone) || "none",
    weightGrams: Number(meta.weight_g ?? 0),
    priceInr,
    compareAtInr: compareAt,
    stock,
    shortDescription: p.subtitle ?? p.description?.slice(0, 140) ?? "",
    longDescription: p.description ?? p.subtitle ?? "",
    images: images.length > 0 ? images : [FALLBACK_IMAGE],
    createdAt: p.created_at ?? new Date().toISOString(),
    popularity: Number(meta.popularity ?? 0),
    attributes: {
      ...meta,
      variantId: primaryVariant?.id,
      categoryName: primaryCategory?.name,
      size: meta.size ?? primaryVariant?.title ?? undefined,
      isFeatured: Boolean(meta.is_featured),
      tags: (p.tags ?? []).map((t) => t.value),
    },
  };
};

/* ------------------------------------------------------------------ *
 * Catalog reads (Medusa v2 Store API)                                  *
 * ------------------------------------------------------------------ */

export async function getAllProducts(): Promise<Product[]> {
  try {
    const regionId = await getDefaultRegionId();
    const params = new URLSearchParams({
      limit: "100",
      fields: "*categories,*variants.calculated_price,+variants.inventory_quantity,+metadata",
    });
    if (regionId) params.set("region_id", regionId);

    const data = await medusaFetch<{ products: MedusaProduct[] }>(
      `/store/products?${params.toString()}`,
      { revalidate: 60 },
    );
    return (data.products ?? []).map(mapMedusaProduct);
  } catch {
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const regionId = await getDefaultRegionId();
    const params = new URLSearchParams({
      handle: slug,
      limit: "1",
      fields: "*categories,*variants.calculated_price,+variants.inventory_quantity,+metadata",
    });
    if (regionId) params.set("region_id", regionId);

    const data = await medusaFetch<{ products: MedusaProduct[] }>(
      `/store/products?${params.toString()}`,
      { revalidate: 60 },
    );
    const match = data.products?.[0];
    return match ? mapMedusaProduct(match) : null;
  } catch {
    return null;
  }
}

export async function getRelatedProducts(
  category: string,
  excludeId?: string,
): Promise<Product[]> {
  try {
    const all = await getAllProducts();
    return all
      .filter((p) => p.category === category && p.id !== excludeId)
      .slice(0, 4);
  } catch {
    return [];
  }
}

export async function getAllCategories(): Promise<Category[]> {
  try {
    const data = await medusaFetch<{ product_categories: MedusaCategory[] }>(
      "/store/product-categories?limit=50&fields=*products",
      { revalidate: 60 },
    );
    return (data.product_categories ?? []).map((c) => ({
      id: c.id,
      slug: c.handle,
      name: c.name,
      imageUrl: typeof c.metadata?.image_url === "string" ? c.metadata.image_url : undefined,
      displayOrder: c.rank ?? 0,
      productCount: c.products?.length ?? 0,
    }));
  } catch {
    return [];
  }
}

export async function searchProducts(q: string): Promise<Product[]> {
  const term = q.trim();
  if (term.length < 2) return [];

  try {
    const regionId = await getDefaultRegionId();
    const params = new URLSearchParams({
      q: term,
      limit: "24",
      fields: "*categories,*variants.calculated_price,+variants.inventory_quantity,+metadata",
    });
    if (regionId) params.set("region_id", regionId);

    const data = await medusaFetch<{ products: MedusaProduct[] }>(
      `/store/products?${params.toString()}`,
    );
    return (data.products ?? []).map(mapMedusaProduct);
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------ *
 * Orders and payments (routed through Next.js /api/v1/* BFF)           *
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
      detail?.error?.message ?? `SanShubh Alankar API ${path} responded ${response.status}`,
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
): Promise<{ paid: boolean; orderId?: string }> {
  const result = await postJson<{ paid?: boolean; status?: string; orderId?: string }>(
    "/v1/payments/verify",
    body,
  );
  return {
    paid: result.paid ?? result.status === "PAID",
    orderId: result.orderId,
  };
}

export async function getOrderById(id: string): Promise<Order> {
  const response = await fetch(`/api/v1/orders/${encodeURIComponent(id)}`, {
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`SanShubh Alankar API /v1/orders/${id} responded ${response.status}`);
  }
  return (await response.json()) as Order;
}
