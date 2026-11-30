import { cookies } from "next/headers";
import { jsonError } from "@/lib/api-shapes";
import { AUTH_COOKIE_NAME, medusaFetch } from "@/lib/medusa";

interface PaymentCollectionResponse {
  payment_collection: {
    id: string;
    payment_sessions?: Array<{
      id: string;
      provider_id: string;
      data?: Record<string, unknown>;
    }>;
  };
}

export async function POST(request: Request) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  const body = (await request.json().catch(() => ({}))) as { orderId?: string };
  const cartId = body.orderId?.trim();

  if (!cartId) {
    return jsonError(400, "VALIDATION_ERROR", "orderId (cart ID) is required.");
  }

  try {
    // 1. Create or retrieve payment collection for this Medusa cart
    const { payment_collection } = await medusaFetch<PaymentCollectionResponse>(
      "/store/payment-collections",
      {
        method: "POST",
        token,
        body: JSON.stringify({ cart_id: cartId }),
      },
    );

    // 2. Initialize Razorpay payment session via our custom Medusa payment provider
    const initialized = await medusaFetch<PaymentCollectionResponse>(
      `/store/payment-collections/${encodeURIComponent(payment_collection.id)}/payment-sessions`,
      {
        method: "POST",
        token,
        body: JSON.stringify({ provider_id: "pp_razorpay_razorpay" }),
      },
    );

    const session = initialized.payment_collection.payment_sessions?.find(
      (s) => s.provider_id === "pp_razorpay_razorpay",
    );
    const data = session?.data ?? {};

    if (!data.razorpay_order_id) {
      return jsonError(
        502,
        "PAYMENT_INIT_FAILED",
        "Razorpay payment session did not return a razorpay_order_id.",
      );
    }

    return Response.json({
      razorpay_order_id: String(data.razorpay_order_id),
      amount: Number(data.amount ?? 0),
      currency: String(data.currency ?? "INR"),
      key_id: String(data.key_id ?? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? ""),
    });
  } catch (err) {
    return jsonError(
      400,
      "PAYMENT_INIT_FAILED",
      err instanceof Error ? err.message : "Could not initialize Razorpay payment.",
    );
  }
}
