import { cookies } from "next/headers";
import { jsonError, orderSummaryShape, type MedusaOrder } from "@/lib/api-shapes";
import { AUTH_COOKIE_NAME, medusaFetch } from "@/lib/medusa";

interface IncomingItem {
  productId?: string;
  variantId?: string;
  slug?: string;
  quantity?: number;
  qty?: number;
}

interface IncomingAddress {
  recipient?: string;
  fullName?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
}

interface MedusaCart {
  id: string;
  currency_code?: string;
  subtotal?: number;
  shipping_total?: number;
  total?: number;
  created_at?: string;
  items?: Array<{
    id: string;
    product_id?: string;
    product_handle?: string;
    title?: string;
    unit_price?: number;
    quantity?: number;
    total?: number;
    thumbnail?: string;
  }>;
}

export async function GET(request: Request) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const limit = Math.min(
    Number(new URL(request.url).searchParams.get("limit") ?? 20) || 20,
    100,
  );

  try {
    const { orders } = await medusaFetch<{ orders: MedusaOrder[] }>(
      `/store/orders?limit=${limit}&order=-created_at`,
      { token },
    );
    const items = (orders ?? []).map(orderSummaryShape);
    return Response.json({ items, count: items.length });
  } catch (err) {
    return jsonError(
      400,
      "READ_FAILED",
      err instanceof Error ? err.message : "Could not load orders.",
    );
  }
}

/**
 * Creates a Medusa Cart populated with line items (priced server-side by Medusa),
 * shipping address, email, and default shipping option. The returned orderId is
 * the Medusa cart ID, which transitions into a finalized Medusa Order upon
 * Razorpay payment verification.
 */
export async function POST(request: Request) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;

  const body = (await request.json().catch(() => ({}))) as {
    items?: IncomingItem[];
    shippingAddress?: IncomingAddress;
    email?: string;
  };

  const incoming = (body.items ?? []).filter((item) => item.productId || item.variantId);
  if (incoming.length === 0) {
    return jsonError(400, "VALIDATION_ERROR", "The bag is empty.", "items");
  }

  try {
    // 1. Resolve India (INR) region
    const { regions } = await medusaFetch<{
      regions: Array<{ id: string; currency_code: string }>;
    }>("/store/regions");
    const region =
      regions.find((r) => r.currency_code?.toLowerCase() === "inr") ?? regions[0];
    if (!region) {
      return jsonError(500, "CONFIG_ERROR", "No store region is configured in Medusa.");
    }

    // 2. Resolve variant IDs for each cart item from Medusa catalog
    const lineItems: Array<{ variant_id: string; quantity: number }> = [];
    for (const item of incoming) {
      let variantId = item.variantId;
      if (!variantId && item.productId) {
        const { product } = await medusaFetch<{
          product: { variants?: Array<{ id: string }> };
        }>(`/store/products/${encodeURIComponent(item.productId)}?region_id=${region.id}`);
        variantId = product?.variants?.[0]?.id;
      }
      if (!variantId) {
        return jsonError(
          409,
          "PRODUCT_UNAVAILABLE",
          "One of the pieces in your bag is no longer available.",
        );
      }
      lineItems.push({
        variant_id: variantId,
        quantity: Math.max(1, Number(item.quantity ?? item.qty ?? 1)),
      });
    }

    // 3. Build shipping address
    const addr = body.shippingAddress ?? {};
    const nameParts = (addr.recipient ?? addr.fullName ?? "").trim().split(/\s+/).filter(Boolean);
    const shippingAddress = {
      first_name: nameParts[0] ?? "",
      last_name: nameParts.slice(1).join(" "),
      phone: addr.phone ?? "",
      address_1: addr.line1 ?? "",
      address_2: addr.line2 ?? "",
      city: addr.city ?? "",
      province: addr.state ?? "",
      postal_code: addr.pincode ?? "",
      country_code: "in",
    };

    // 4. Create Medusa cart
    const { cart } = await medusaFetch<{ cart: MedusaCart }>("/store/carts", {
      method: "POST",
      token,
      body: JSON.stringify({
        region_id: region.id,
        email: body.email ?? "",
        shipping_address: shippingAddress,
        billing_address: shippingAddress,
        items: lineItems,
      }),
    });

    // 5. Attach first available shipping option if present
    try {
      const { shipping_options } = await medusaFetch<{
        shipping_options: Array<{ id: string }>;
      }>(`/store/shipping-options?cart_id=${encodeURIComponent(cart.id)}`, { token });
      if (shipping_options?.[0]?.id) {
        await medusaFetch(`/store/carts/${encodeURIComponent(cart.id)}/shipping-methods`, {
          method: "POST",
          token,
          body: JSON.stringify({ option_id: shipping_options[0].id }),
        });
      }
    } catch {
      // Shipping option optional if not configured yet
    }

    const { cart: updatedCart } = await medusaFetch<{ cart: MedusaCart }>(
      `/store/carts/${encodeURIComponent(cart.id)}`,
      { token },
    );

    const items = updatedCart.items ?? [];
    return Response.json(
      {
        orderId: updatedCart.id,
        status: "PENDING_PAYMENT",
        currency: (updatedCart.currency_code ?? "inr").toUpperCase(),
        total: Number(updatedCart.total ?? 0),
        itemCount: items.reduce((sum, i) => sum + Number(i.quantity ?? 0), 0),
        createdAt: updatedCart.created_at ?? new Date().toISOString(),
        amounts: {
          subtotal: Number(updatedCart.subtotal ?? updatedCart.total ?? 0),
          shipping: Number(updatedCart.shipping_total ?? 0),
          discount: 0,
          tax: 0,
          total: Number(updatedCart.total ?? 0),
        },
      },
      { status: 201 },
    );
  } catch (err) {
    return jsonError(
      400,
      "CREATE_FAILED",
      err instanceof Error ? err.message : "Could not create order.",
    );
  }
}
