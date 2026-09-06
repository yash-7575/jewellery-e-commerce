import type { OrderStatus as UiOrderStatus } from "@/components/types";
import type { AddressRow, OrderItemRow, OrderRow, OrderStatus } from "./supabase/types";

/** DB order status -> the status vocabulary the storefront components render. */
const STATUS_MAP: Record<OrderStatus, UiOrderStatus> = {
  PENDING: "PENDING_PAYMENT",
  PAID: "PAID",
  PACKED: "PROCESSING",
  SHIPPED: "SHIPPED",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
};

export const toUiStatus = (status: OrderStatus): UiOrderStatus =>
  STATUS_MAP[status] ?? "PENDING_PAYMENT";

export const addressShape = (row: AddressRow) => ({
  addressId: row.id,
  label: row.label ?? "",
  recipient: row.full_name,
  phone: row.phone,
  line1: row.line1,
  line2: row.line2 ?? "",
  city: row.city,
  state: row.state,
  pincode: row.pincode,
  country: row.country,
  isDefault: row.is_default,
});

export const orderItemShape = (row: OrderItemRow) => ({
  productId: row.product_id ?? "",
  slug: row.slug ?? "",
  name: row.name,
  unitPrice: row.unit_price_inr,
  qty: row.qty,
  lineTotal: row.line_total_inr,
  imageUrl: row.image_url ?? "",
});

export const orderSummaryShape = (row: OrderRow, itemCount: number) => ({
  orderId: row.id,
  orderNumber: row.order_number,
  status: toUiStatus(row.status),
  currency: "INR",
  total: row.total_inr,
  itemCount,
  createdAt: row.created_at,
});

export const orderShape = (row: OrderRow, items: OrderItemRow[]) => ({
  ...orderSummaryShape(row, items.reduce((sum, item) => sum + item.qty, 0)),
  updatedAt: row.updated_at,
  items: items.map(orderItemShape),
  shippingAddress: row.shipping_address,
  amounts: {
    subtotal: row.subtotal_inr,
    shipping: row.shipping_inr,
    discount: 0,
    tax: 0,
    total: row.total_inr,
  },
});

export const jsonError = (
  status: number,
  code: string,
  message: string,
  field: string | null = null,
) => Response.json({ error: { code, message, field } }, { status });
