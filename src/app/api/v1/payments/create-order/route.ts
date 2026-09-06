import { createClient } from "@/lib/supabase/server";
import { jsonError } from "@/lib/api-shapes";

const RAZORPAY_ORDERS_URL = "https://api.razorpay.com/v1/orders";

export async function POST(request: Request) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return jsonError(500, "PAYMENTS_NOT_CONFIGURED", "Razorpay keys are not configured.");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "UNAUTHORIZED", "Sign in required to start payment.");

  const { orderId } = (await request.json().catch(() => ({}))) as { orderId?: string };
  if (!orderId) return jsonError(400, "VALIDATION_ERROR", "orderId is required.", "orderId");

  // RLS scopes this to the caller's own orders.
  const { data: order } = await supabase
    .from("orders")
    .select("id, order_number, total_inr, payment_status")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) return jsonError(404, "ORDER_NOT_FOUND", "That order could not be found.");
  if (order.payment_status === "PAID") {
    return jsonError(409, "ALREADY_PAID", "This order has already been paid.");
  }

  const amountPaise = order.total_inr * 100;

  const response = await fetch(RAZORPAY_ORDERS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: order.order_number,
      notes: { aaranya_order_id: order.id },
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    console.error("razorpay order create failed", response.status, detail);
    return jsonError(502, "GATEWAY_ERROR", "The payment gateway rejected this order.");
  }

  const razorpayOrder = (await response.json()) as { id: string; amount: number; currency: string };

  await supabase
    .from("orders")
    .update({ razorpay_order_id: razorpayOrder.id })
    .eq("id", order.id);

  return Response.json({
    razorpay_order_id: razorpayOrder.id,
    amount: razorpayOrder.amount, // paise, handed straight to the Razorpay SDK
    currency: razorpayOrder.currency,
    key_id: keyId,
  });
}
