import { createClient } from "@/lib/supabase/server";
import { jsonError, orderShape } from "@/lib/api-shapes";
import type { OrderItemRow, OrderRow } from "@/lib/supabase/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "UNAUTHORIZED", "Sign in to view this order.");

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items ( * )")
    .eq("id", orderId)
    .maybeSingle();

  if (error) return jsonError(500, "READ_FAILED", error.message);
  if (!data) return jsonError(404, "ORDER_NOT_FOUND", `No order exists for id '${orderId}'.`);

  const { order_items: items, ...order } = data as OrderRow & {
    order_items: OrderItemRow[];
  };

  return Response.json(orderShape(order as OrderRow, items ?? []));
}
