import crypto from "node:crypto";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { jsonError } from "@/lib/api-shapes";

const signatureMatches = (expected: string, received: string): boolean => {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

export async function POST(request: Request) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return jsonError(500, "PAYMENTS_NOT_CONFIGURED", "Razorpay keys are not configured.");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "UNAUTHORIZED", "Sign in required to verify payment.");

  const body = (await request.json().catch(() => ({}))) as {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
    orderId?: string;
  };

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
    return jsonError(400, "VALIDATION_ERROR", "Missing payment verification fields.");
  }

  const { data: order } = await supabase
    .from("orders")
    .select("id, razorpay_order_id")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) return jsonError(404, "ORDER_NOT_FOUND", "That order could not be found.");
  if (order.razorpay_order_id !== razorpay_order_id) {
    return jsonError(400, "ORDER_MISMATCH", "This payment belongs to a different order.");
  }

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (!signatureMatches(expected, razorpay_signature)) {
    // Signature failures are recorded so the shop can see abandoned attempts.
    const admin = createAdminClient();
    await admin
      .from("orders")
      .update({ payment_status: "FAILED" })
      .eq("id", orderId);
    return jsonError(400, "SIGNATURE_INVALID", "Payment verification failed.");
  }

  // Signature is proven, so this write is trusted and bypasses RLS.
  const admin = createAdminClient();
  const { error } = await admin
    .from("orders")
    .update({
      status: "PAID",
      payment_status: "PAID",
      razorpay_payment_id,
    })
    .eq("id", orderId);

  if (error) return jsonError(500, "UPDATE_FAILED", error.message);

  await admin.rpc("decrement_stock_for_order", { p_order_id: orderId });

  return Response.json({ paid: true, status: "PAID" });
}
