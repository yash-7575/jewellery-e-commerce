"use client";

import { useState } from "react";
import { CaretDown } from "@phosphor-icons/react";
import StatusPill from "@/components/admin/StatusPill";
import { formatDate, formatInr } from "@/lib/format";
import type { OrderItemRow, OrderRow, OrderStatus } from "@/lib/supabase/types";

type OrderWithItems = OrderRow & { order_items: OrderItemRow[] };

const FLOW: OrderStatus[] = ["PENDING", "PAID", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"];

const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Awaiting payment",
  PAID: "Paid",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export default function OrderList({
  orders,
  onStatusChange,
}: {
  orders: OrderWithItems[];
  onStatusChange: (
    orderId: string,
    status: OrderStatus,
  ) => Promise<{ ok: boolean; message?: string }>;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statuses, setStatuses] = useState<Record<string, OrderStatus>>(
    Object.fromEntries(orders.map((order) => [order.id, order.status])),
  );

  if (orders.length === 0) {
    return (
      <p className="border border-dashed border-black/15 bg-white/50 px-6 py-16 text-center font-sans text-sm text-muted">
        No orders yet. When a customer pays, the order lands here with their address.
      </p>
    );
  }

  const changeStatus = async (orderId: string, status: OrderStatus) => {
    const previous = statuses[orderId];
    setStatuses((current) => ({ ...current, [orderId]: status }));
    setSavingId(orderId);
    setError(null);

    const result = await onStatusChange(orderId, status);
    if (!result.ok) {
      setStatuses((current) => ({ ...current, [orderId]: previous }));
      setError(result.message ?? "Could not update that order.");
    }
    setSavingId(null);
  };

  return (
    <div>
      {error && (
        <p role="alert" className="mb-5 rounded-sm border border-forest/30 bg-white/70 p-3 font-sans text-sm text-forest">
          {error}
        </p>
      )}

      <ul className="divide-y divide-black/5 border-y border-black/5">
        {orders.map((order) => {
          const open = openId === order.id;
          const address = order.shipping_address as Record<string, string>;

          return (
            <li key={order.id} className="py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : order.id)}
                  aria-expanded={open}
                  className="flex min-w-0 flex-1 items-start gap-3 text-left"
                >
                  <CaretDown
                    size={16}
                    className={`mt-1 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
                  />
                  <span className="min-w-0">
                    <span className="block font-sans text-sm text-ink">{order.order_number}</span>
                    <span className="block truncate font-sans text-xs text-muted">
                      {order.email} · {formatDate(order.created_at)} ·{" "}
                      {order.order_items?.length ?? 0} piece
                      {(order.order_items?.length ?? 0) === 1 ? "" : "s"}
                    </span>
                  </span>
                </button>

                <div className="flex items-center gap-3">
                  <StatusPill status={order.payment_status} />
                  <span className="font-sans text-sm text-ink">{formatInr(order.total_inr)}</span>
                </div>
              </div>

              {open && (
                <div className="mt-4 grid gap-6 pl-7 lg:grid-cols-[1.4fr_1fr]">
                  <div>
                    <h3 className="font-sans text-xs uppercase tracking-[0.16em] text-muted">
                      Pieces
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {(order.order_items ?? []).map((item) => (
                        <li
                          key={item.id}
                          className="flex items-baseline justify-between gap-4 font-sans text-sm"
                        >
                          <span className="text-ink">
                            {item.name}
                            <span className="text-muted"> x{item.qty}</span>
                          </span>
                          <span className="shrink-0 text-muted">
                            {formatInr(item.line_total_inr)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5">
                      <label className="block">
                        <span className="font-sans text-xs uppercase tracking-[0.16em] text-muted">
                          Fulfilment
                        </span>
                        <select
                          value={statuses[order.id]}
                          disabled={savingId === order.id}
                          onChange={(event) =>
                            changeStatus(order.id, event.target.value as OrderStatus)
                          }
                          className="mt-2 w-full max-w-xs rounded-sm border border-black/15 bg-white/80 px-4 py-3 font-sans text-sm text-ink focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest disabled:opacity-60"
                        >
                          {FLOW.map((status) => (
                            <option key={status} value={status}>
                              {STATUS_LABEL[status]}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-sans text-xs uppercase tracking-[0.16em] text-muted">
                      Ship to
                    </h3>
                    <address className="mt-3 font-sans text-sm not-italic leading-relaxed text-ink">
                      {address?.recipient && <span className="block">{address.recipient}</span>}
                      {address?.line1 && <span className="block">{address.line1}</span>}
                      {address?.line2 && <span className="block">{address.line2}</span>}
                      {(address?.city || address?.state) && (
                        <span className="block">
                          {[address.city, address.state].filter(Boolean).join(", ")}{" "}
                          {address?.pincode}
                        </span>
                      )}
                      {address?.phone && (
                        <a
                          href={`tel:${address.phone}`}
                          className="mt-2 block text-forest underline underline-offset-4"
                        >
                          {address.phone}
                        </a>
                      )}
                    </address>
                    {order.razorpay_payment_id && (
                      <p className="mt-4 font-sans text-xs text-muted">
                        Razorpay payment {order.razorpay_payment_id}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
