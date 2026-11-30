import { cookies } from "next/headers";
import { jsonError } from "@/lib/api-shapes";
import { AUTH_COOKIE_NAME, medusaFetch } from "@/lib/medusa";

interface VerifyBody {
  orderId?: string;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
}

interface CartResponse {
  cart: {
    id: string;
    payment_collection?: { id: string } | null;
  };
}

interface CompleteCartResponse {
  type: "order" | "cart";
  order?: { id: string };
  error?: { message?: string };
}

export async function POST(request: Request) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  const body = (await request.json().catch(() => ({}))) as VerifyBody;

  const cartId = body.orderId?.trim();
  if (
    !cartId ||
    !body.razorpay_order_id ||
    !body.razorpay_payment_id ||
    !body.razorpay_signature
  ) {
    return jsonError(400, "VALIDATION_ERROR", "Missing Razorpay verification details.");
  }

  try {
    // 1. Load cart to get its payment collection ID
    const { cart } = await medusaFetch<CartResponse>(
      `/store/carts/${encodeURIComponent(cartId)}`,
      { token },
    );

    const paymentCollectionId = cart.payment_collection?.id;
    if (!paymentCollectionId) {
      return jsonError(400, "PAYMENT_NOT_FOUND", "Payment collection not found for this cart.");
    }

    // 2. Pass Razorpay signature payload into the payment session so Medusa's
    //    RazorpayPaymentProviderService.authorizePayment verifies the HMAC signature.
    await medusaFetch(
      `/store/payment-collections/${encodeURIComponent(paymentCollectionId)}/payment-sessions`,
      {
        method: "POST",
        token,
        body: JSON.stringify({
          provider_id: "pp_razorpay_razorpay",
          data: {
            razorpay_order_id: body.razorpay_order_id,
            razorpay_payment_id: body.razorpay_payment_id,
            razorpay_signature: body.razorpay_signature,
          },
        }),
      },
    );

    // 3. Complete the cart — Medusa authorizes payment and creates the finalized Order
    const completed = await medusaFetch<CompleteCartResponse>(
      `/store/carts/${encodeURIComponent(cartId)}/complete`,
      { method: "POST", token },
    );

    if (completed.type !== "order" || !completed.order?.id) {
      return jsonError(
        400,
        "PAYMENT_VERIFY_FAILED",
        completed.error?.message ?? "Payment could not be verified.",
      );
    }

    return Response.json({
      paid: true,
      status: "PAID",
      orderId: completed.order.id,
    });
  } catch (err) {
    return jsonError(
      400,
      "PAYMENT_VERIFY_FAILED",
      err instanceof Error ? err.message : "Payment verification failed.",
    );
  }
}
