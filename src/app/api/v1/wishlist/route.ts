import { createClient } from "@/lib/supabase/server";
import { jsonError } from "@/lib/api-shapes";
import type { ProductImage } from "@/lib/supabase/types";

interface WishlistRow {
  created_at: string;
  products: {
    id: string;
    slug: string;
    name: string;
    price_inr: number;
    stock: number;
    images: ProductImage[];
  } | null;
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const { data, error } = await supabase
    .from("wishlist_items")
    .select("created_at, products ( id, slug, name, price_inr, stock, images )")
    .order("created_at", { ascending: false });

  if (error) return jsonError(500, "READ_FAILED", error.message);

  const items = ((data ?? []) as unknown as WishlistRow[])
    .filter((row) => row.products)
    .map((row) => {
      const product = row.products!;
      return {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price_inr,
        currency: "INR",
        imageUrl: product.images?.[0]?.url ?? "",
        addedAt: row.created_at,
        inStock: product.stock > 0,
      };
    });

  return Response.json({ items, count: items.length });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "UNAUTHORIZED", "Sign in to save pieces.");

  const { productId } = (await request.json().catch(() => ({}))) as { productId?: string };
  if (!productId) return jsonError(400, "VALIDATION_ERROR", "productId is required.", "productId");

  const { error } = await supabase
    .from("wishlist_items")
    .upsert({ user_id: user.id, product_id: productId });

  if (error) return jsonError(400, "CREATE_FAILED", error.message);
  return Response.json({ productId, saved: true }, { status: 201 });
}
