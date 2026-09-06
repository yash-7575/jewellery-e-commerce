import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { requireAdmin } from "@/lib/admin";
import { formatDate, formatInr } from "@/lib/format";
import StatusPill from "@/components/admin/StatusPill";
import type { OrderRow, OrderStatus } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

interface Metric {
  label: string;
  value: string;
  hint: string;
}

export default async function AdminOverviewPage() {
  const { supabase, profile } = await requireAdmin();

  const [products, hidden, lowStock, orders, paidOrders, messages] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", false),
    supabase
      .from("products")
      .select("id, name, slug, stock")
      .lte("stock", 3)
      .eq("is_active", true)
      .order("stock", { ascending: true })
      .limit(5),
    supabase
      .from("orders")
      .select("id, order_number, email, status, total_inr, created_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("orders").select("total_inr").eq("payment_status", "PAID"),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("is_read", false),
  ]);

  const revenue = ((paidOrders.data ?? []) as Array<{ total_inr: number }>).reduce(
    (sum, order) => sum + order.total_inr,
    0,
  );

  const recentOrders = (orders.data ?? []) as Array<
    Pick<OrderRow, "id" | "order_number" | "email" | "status" | "total_inr" | "created_at">
  >;
  const low = (lowStock.data ?? []) as Array<{
    id: string;
    name: string;
    slug: string;
    stock: number;
  }>;

  const metrics: Metric[] = [
    {
      label: "Pieces",
      value: String(products.count ?? 0),
      hint: `${hidden.count ?? 0} hidden from the shop`,
    },
    {
      label: "Orders",
      value: String(orders.count ?? 0),
      hint: "most recent first",
    },
    { label: "Paid to date", value: formatInr(revenue), hint: "settled through Razorpay" },
    {
      label: "Unread messages",
      value: String(messages.count ?? 0),
      hint: "from the contact form",
    },
  ];

  const firstName = (profile.full_name ?? profile.email ?? "there").split(" ")[0];

  return (
    <div className="space-y-10">
      <header>
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">
          Good to see you, <span className="font-serif-i">{firstName}</span>
        </h1>
        <p className="mt-2 font-sans text-sm text-muted">
          Everything the storefront shows is edited from here.
        </p>
      </header>

      <section aria-label="At a glance" className="grid gap-px bg-black/10 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="bg-creamLight px-5 py-6">
            <p className="font-sans text-xs uppercase tracking-[0.18em] text-muted">
              {metric.label}
            </p>
            <p className="mt-3 font-serif text-3xl text-ink">{metric.value}</p>
            <p className="mt-1 font-sans text-xs text-muted">{metric.hint}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <section aria-labelledby="recent-orders">
          <div className="flex items-baseline justify-between">
            <h2 id="recent-orders" className="font-serif text-2xl text-ink">
              Recent orders
            </h2>
            <Link
              href="/admin/orders"
              className="flex items-center gap-1 font-sans text-sm text-forest transition-opacity hover:opacity-70"
            >
              All orders <ArrowRight size={15} />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="mt-5 border border-dashed border-black/15 bg-white/50 px-5 py-10 text-center font-sans text-sm text-muted">
              No orders yet. They will appear here the moment a customer pays.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-black/5 border-y border-black/5">
              {recentOrders.map((order) => (
                <li key={order.id}>
                  <Link
                    href="/admin/orders"
                    className="flex items-center justify-between gap-4 px-1 py-4 transition-colors hover:bg-white/60"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-sans text-sm text-ink">{order.order_number}</p>
                      <p className="truncate font-sans text-xs text-muted">
                        {order.email} · {formatDate(order.created_at)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <StatusPill status={order.status as OrderStatus} />
                      <span className="font-sans text-sm text-ink">
                        {formatInr(order.total_inr)}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="low-stock">
          <h2 id="low-stock" className="font-serif text-2xl text-ink">
            Running low
          </h2>
          {low.length === 0 ? (
            <p className="mt-5 border border-dashed border-black/15 bg-white/50 px-5 py-10 text-center font-sans text-sm text-muted">
              Every live piece has stock in hand.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-black/5 border-y border-black/5">
              {low.map((product) => (
                <li key={product.id} className="flex items-center justify-between gap-3 py-4">
                  <span className="min-w-0 truncate font-sans text-sm text-ink">
                    {product.name}
                  </span>
                  <span className="shrink-0 font-sans text-xs text-forest">
                    {product.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
