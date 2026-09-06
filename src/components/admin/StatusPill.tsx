import type { OrderStatus, PaymentStatus } from "@/lib/supabase/types";

const TONE: Record<string, string> = {
  PENDING: "border-black/15 text-muted",
  PAID: "border-forest/35 bg-forest/10 text-forest",
  PACKED: "border-forest/35 text-forest",
  SHIPPED: "border-forest/35 text-forest",
  DELIVERED: "border-forest bg-forest text-cream",
  CANCELLED: "border-black/15 text-muted line-through",
  FAILED: "border-black/25 text-ink",
  REFUNDED: "border-black/15 text-muted",
};

const LABEL: Record<string, string> = {
  PENDING: "Awaiting payment",
  PAID: "Paid",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  FAILED: "Payment failed",
  REFUNDED: "Refunded",
};

export default function StatusPill({ status }: { status: OrderStatus | PaymentStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-full border px-3 py-1 font-sans text-[11px] uppercase tracking-[0.12em] ${
        TONE[status] ?? "border-black/15 text-muted"
      }`}
    >
      {LABEL[status] ?? status}
    </span>
  );
}
