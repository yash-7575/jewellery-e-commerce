import { createClient } from "@/lib/supabase/server";
import { jsonError, orderShape, orderSummaryShape } from "@/lib/api-shapes";
import type { OrderItemRow, OrderRow } from "@/lib/supabase/types";

interface IncomingItem {
  productId?: string;
  slug?: string;
  quantity?: number;
  qty?: number;
  metal?: string;
  size?: string;
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const limit = Math.min(
    Number(new URL(request.url).searchParams.get("limit") ?? 20) || 20,
    100,
  );

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items ( qty )")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return jsonError(500, "READ_FAILED", error.message);

  const items = (data ?? []).map((row) => {
    const { order_items: orderItems, ...order } = row as OrderRow & {
      order_items: Array<{ qty: number }>;
    };
    const count = (orderItems ?? []).reduce((sum, item) => sum + item.qty, 0);
    return orderSummaryShape(order as OrderRow, count);
  });

  return Response.json({ items, count: items.length });
}

/**
 * Creates an order. Line prices are read from the products table rather than
 * trusted from the request, so a tampered cart cannot change what is charged.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "UNAUTHORIZED", "Sign in required to place an order.");

  const body = (await request.json().catch(() => ({}))) as {
    items?: IncomingItem[];
    shippingAddress?: Record<string, unknown>;
    email?: string;
  };

  const incoming = (body.items ?? []).filter((item) => item.productId);
  if (incoming.length === 0) {
    return jsonError(400, "VALIDATION_ERROR", "The bag is empty.", "items");
  }

  const { data: products, error: productError } = await supabase
    .from("products")
    .select("id, slug, name, price_inr, stock, images, metal, is_active")
    .in(
      "id",
      incoming.map((item) => item.productId as string),
    );

  if (productError) return jsonError(500, "READ_FAILED", productError.message);

  const byId = new Map((products ?? []).map((product) => [product.id, product]));
  const lines = [];

  for (const item of incoming) {
    const product = byId.get(item.productId as string);
    if (!product || !product.is_active) {
      return jsonError(409, "PRODUCT_UNAVAILABLE", `A piece in your bag is no longer available.`);
    }

    const qty = Math.max(1, Number(item.quantity ?? item.qty ?? 1));
    if (product.stock < qty) {
      return jsonError(409, "OUT_OF_STOCK", `${product.name} does not have ${qty} in stock.`);
    }

    const images = (product.images ?? []) as Array<{ url: string }>;
    lines.push({
      product_id: product.id,
      slug: product.slug,
      name: product.name,
      unit_price_inr: product.price_inr,
      qty,
      line_total_inr: product.price_inr * qty,
      image_url: images[0]?.url ?? null,
      metal: item.metal ?? product.metal,
      size: item.size ?? null,
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.line_total_inr, 0);

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      email: body.email ?? user.email ?? "",
      status: "PENDING",
      payment_status: "PENDING",
      subtotal_inr: subtotal,
      shipping_inr: 0,
      total_inr: subtotal,
      shipping_address: (body.shippingAddress ?? {}) as Record<string, never>,
    })
    .select("*")
    .single();

  if (orderError || !order) {
    return jsonError(400, "CREATE_FAILED", orderError?.message ?? "Could not create the order.");
  }

  const { data: savedItems, error: itemsError } = await supabase
    .from("order_items")
    .insert(lines.map((line) => ({ ...line, order_id: order.id })))
    .select("*");

  if (itemsError) {
    await supabase.from("orders").delete().eq("id", order.id);
    return jsonError(400, "CREATE_FAILED", itemsError.message);
  }

  return Response.json(
    orderShape(order as OrderRow, (savedItems ?? []) as OrderItemRow[]),
    { status: 201 },
  );
}
