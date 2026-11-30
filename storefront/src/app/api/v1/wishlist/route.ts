import { cookies } from "next/headers";
import { jsonError } from "@/lib/api-shapes";
import { AUTH_COOKIE_NAME, medusaFetch } from "@/lib/medusa";

interface WishlistRecord {
  id: string;
  product_id: string;
  created_at?: string;
}

interface MedusaProduct {
  id: string;
  handle: string;
  title: string;
  thumbnail?: string | null;
  variants?: Array<{
    calculated_price?: { calculated_amount?: number | null } | null;
    prices?: Array<{ amount: number; currency_code: string }>;
  }>;
}

export async function GET() {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  try {
    const { items } = await medusaFetch<{ items: WishlistRecord[] }>("/store/wishlist", {
      token,
    });

    if (!items || items.length === 0) {
      return Response.json({ items: [], count: 0 });
    }

    const ids = items.map((i) => i.product_id);
    const params = new URLSearchParams();
    ids.forEach((id) => params.append("id[]", id));
    params.set("fields", "*variants.calculated_price");

    const { products } = await medusaFetch<{ products: MedusaProduct[] }>(
      `/store/products?${params.toString()}`,
    ).catch(() => ({ products: [] as MedusaProduct[] }));

    const productById = new Map((products ?? []).map((p) => [p.id, p]));

    const hydrated = items
      .map((entry) => {
        const product = productById.get(entry.product_id);
        if (!product) return null;
        const v = product.variants?.[0];
        const price = Number(
          v?.calculated_price?.calculated_amount ?? v?.prices?.[0]?.amount ?? 0,
        );
        return {
          productId: product.id,
          slug: product.handle,
          name: product.title,
          price,
          currency: "INR",
          imageUrl: product.thumbnail ?? "",
          addedAt: entry.created_at ?? new Date().toISOString(),
          inStock: true,
        };
      })
      .filter(Boolean);

    return Response.json({ items: hydrated, count: hydrated.length });
  } catch (err) {
    return jsonError(
      400,
      "READ_FAILED",
      err instanceof Error ? err.message : "Could not load wishlist.",
    );
  }
}

export async function POST(request: Request) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const body = (await request.json().catch(() => ({}))) as { productId?: string };
  if (!body.productId) {
    return jsonError(400, "VALIDATION_ERROR", "productId is required.");
  }

  try {
    const data = await medusaFetch("/store/wishlist", {
      method: "POST",
      token,
      body: JSON.stringify({ product_id: body.productId }),
    });
    return Response.json(data, { status: 201 });
  } catch (err) {
    return jsonError(
      400,
      "CREATE_FAILED",
      err instanceof Error ? err.message : "Could not add to wishlist.",
    );
  }
}
