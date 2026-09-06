import { requireAdmin } from "@/lib/admin";
import OrderList from "@/components/admin/OrderList";
import { setOrderStatus } from "./actions";
import type { OrderItemRow, OrderRow } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const { supabase } = await requireAdmin();

  const { data } = await supabase
    .from("orders")
    .select("*, order_items ( * )")
    .order("created_at", { ascending: false })
    .limit(100);

  const orders = (data ?? []) as Array<OrderRow & { order_items: OrderItemRow[] }>;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">Orders</h1>
        <p className="mt-2 font-sans text-sm text-muted">
          Every order, newest first. Move one along as you pack and ship it.
        </p>
      </header>

      <OrderList orders={orders} onStatusChange={setOrderStatus} />
    </div>
  );
}
