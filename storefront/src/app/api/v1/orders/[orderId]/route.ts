import { cookies } from "next/headers";
import { jsonError, orderShape, type MedusaOrder } from "@/lib/api-shapes";
import { AUTH_COOKIE_NAME, medusaFetch } from "@/lib/medusa";

interface Params {
  params: Promise<{ orderId: string }>;
}

export async function GET(_request: Request, { params }: Params) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  const { orderId } = await params;

  try {
    const { order } = await medusaFetch<{ order: MedusaOrder }>(
      `/store/orders/${encodeURIComponent(orderId)}`,
      { token },
    );
    return Response.json(orderShape(order));
  } catch (err) {
    return jsonError(
      404,
      "NOT_FOUND",
      err instanceof Error ? err.message : "Order not found.",
    );
  }
}
