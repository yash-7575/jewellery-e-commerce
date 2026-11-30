import type { OrderStatus as UiOrderStatus } from "@/components/types";

export interface MedusaAddress {
  id: string;
  address_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  address_1?: string | null;
  address_2?: string | null;
  city?: string | null;
  province?: string | null;
  postal_code?: string | null;
  country_code?: string | null;
  is_default_shipping?: boolean;
  metadata?: Record<string, unknown> | null;
}

export interface MedusaOrderItem {
  id: string;
  product_id?: string | null;
  product_handle?: string | null;
  title?: string | null;
  product_title?: string | null;
  unit_price?: number;
  quantity?: number;
  total?: number;
  thumbnail?: string | null;
}

export interface MedusaOrder {
  id: string;
  display_id?: number;
  status?: string;
  payment_status?: string;
  fulfillment_status?: string;
  currency_code?: string;
  subtotal?: number;
  shipping_total?: number;
  discount_total?: number;
  tax_total?: number;
  total?: number;
  created_at?: string;
  updated_at?: string;
  items?: MedusaOrderItem[];
  shipping_address?: MedusaAddress | null;
}

export const toUiOrderStatus = (order: MedusaOrder): UiOrderStatus => {
  if (order.status === "canceled") return "CANCELLED";
  if (order.payment_status === "refunded") return "REFUNDED";
  if (order.fulfillment_status === "delivered") return "DELIVERED";
  if (order.fulfillment_status === "shipped") return "SHIPPED";
  if (order.fulfillment_status === "partially_fulfilled" || order.fulfillment_status === "fulfilled") {
    return "PROCESSING";
  }
  if (order.payment_status === "captured" || order.payment_status === "authorized") {
    return "PAID";
  }
  return "PENDING_PAYMENT";
};

export const addressShape = (addr: MedusaAddress) => ({
  addressId: addr.id,
  label: addr.address_name ?? String(addr.metadata?.label ?? ""),
  recipient: [addr.first_name, addr.last_name].filter(Boolean).join(" ").trim(),
  phone: addr.phone ?? "",
  line1: addr.address_1 ?? "",
  line2: addr.address_2 ?? "",
  city: addr.city ?? "",
  state: addr.province ?? "",
  pincode: addr.postal_code ?? "",
  country: addr.country_code?.toUpperCase() === "IN" ? "India" : (addr.country_code ?? "India"),
  isDefault: Boolean(addr.is_default_shipping),
});

export const orderItemShape = (item: MedusaOrderItem) => {
  const unitPrice = Number(item.unit_price ?? 0);
  const qty = Number(item.quantity ?? 1);
  return {
    productId: item.product_id ?? item.id,
    slug: item.product_handle ?? "",
    name: item.product_title ?? item.title ?? "Jewellery piece",
    unitPrice,
    qty,
    lineTotal: Number(item.total ?? unitPrice * qty),
    imageUrl: item.thumbnail ?? "",
  };
};

export const orderSummaryShape = (order: MedusaOrder) => {
  const items = order.items ?? [];
  const itemCount = items.reduce((sum, item) => sum + Number(item.quantity ?? 0), 0);
  return {
    orderId: order.id,
    orderNumber: order.display_id ? `AAR-${order.display_id}` : order.id,
    status: toUiOrderStatus(order),
    currency: (order.currency_code ?? "inr").toUpperCase(),
    total: Number(order.total ?? 0),
    itemCount,
    createdAt: order.created_at ?? new Date().toISOString(),
  };
};

export const orderShape = (order: MedusaOrder) => ({
  ...orderSummaryShape(order),
  updatedAt: order.updated_at ?? order.created_at,
  items: (order.items ?? []).map(orderItemShape),
  shippingAddress: order.shipping_address ? addressShape(order.shipping_address) : undefined,
  amounts: {
    subtotal: Number(order.subtotal ?? order.total ?? 0),
    shipping: Number(order.shipping_total ?? 0),
    discount: Number(order.discount_total ?? 0),
    tax: Number(order.tax_total ?? 0),
    total: Number(order.total ?? 0),
  },
});

export const jsonError = (
  status: number,
  code: string,
  message: string,
  field: string | null = null,
) => Response.json({ error: { code, message, field } }, { status });
