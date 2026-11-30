import { cookies } from "next/headers";
import { addressShape, jsonError, type MedusaAddress } from "@/lib/api-shapes";
import { AUTH_COOKIE_NAME, medusaFetch } from "@/lib/medusa";

interface Params {
  params: Promise<{ addressId: string }>;
}

export async function PATCH(request: Request, { params }: Params) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const { addressId } = await params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const payload: Record<string, unknown> = {};

  if (typeof body.label === "string") payload.address_name = body.label.trim();
  if (typeof body.recipient === "string") {
    const parts = body.recipient.trim().split(/\s+/).filter(Boolean);
    payload.first_name = parts[0] ?? "";
    payload.last_name = parts.slice(1).join(" ");
  }
  if (typeof body.phone === "string") payload.phone = body.phone.trim();
  if (typeof body.line1 === "string") payload.address_1 = body.line1.trim();
  if (typeof body.line2 === "string") payload.address_2 = body.line2.trim();
  if (typeof body.city === "string") payload.city = body.city.trim();
  if (typeof body.state === "string") payload.province = body.state.trim();
  if (typeof body.pincode === "string") payload.postal_code = body.pincode.trim();
  if (typeof body.isDefault === "boolean") payload.is_default_shipping = body.isDefault;

  try {
    const { customer } = await medusaFetch<{ customer: { addresses?: MedusaAddress[] } }>(
      `/store/customers/me/addresses/${encodeURIComponent(addressId)}`,
      {
        method: "POST",
        token,
        body: JSON.stringify(payload),
      },
    );
    const updated = customer?.addresses?.find((a) => a.id === addressId);
    return Response.json(updated ? addressShape(updated) : { ok: true });
  } catch (err) {
    return jsonError(400, "UPDATE_FAILED", err instanceof Error ? err.message : "Could not update address.");
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const { addressId } = await params;
  try {
    await medusaFetch(`/store/customers/me/addresses/${encodeURIComponent(addressId)}`, {
      method: "DELETE",
      token,
    });
    return Response.json({ deleted: true });
  } catch (err) {
    return jsonError(400, "DELETE_FAILED", err instanceof Error ? err.message : "Could not delete address.");
  }
}
