import { cookies } from "next/headers";
import { addressShape, jsonError, type MedusaAddress } from "@/lib/api-shapes";
import { AUTH_COOKIE_NAME, medusaFetch } from "@/lib/medusa";

interface IncomingAddress {
  label?: string;
  recipient?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  isDefault?: boolean;
}

export async function GET() {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  try {
    const { addresses } = await medusaFetch<{ addresses: MedusaAddress[] }>(
      "/store/customers/me/addresses",
      { token },
    );
    const items = (addresses ?? []).map(addressShape);
    return Response.json({ items, count: items.length });
  } catch (err) {
    return jsonError(400, "READ_FAILED", err instanceof Error ? err.message : "Could not load addresses.");
  }
}

export async function POST(request: Request) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const body = (await request.json().catch(() => ({}))) as IncomingAddress;
  const parts = (body.recipient ?? "").trim().split(/\s+/).filter(Boolean);

  try {
    const { customer } = await medusaFetch<{ customer: { addresses?: MedusaAddress[] } }>(
      "/store/customers/me/addresses",
      {
        method: "POST",
        token,
        body: JSON.stringify({
          address_name: body.label?.trim() || "Home",
          first_name: parts[0] ?? "",
          last_name: parts.slice(1).join(" "),
          phone: body.phone?.trim() ?? "",
          address_1: body.line1?.trim() ?? "",
          address_2: body.line2?.trim() ?? "",
          city: body.city?.trim() ?? "",
          province: body.state?.trim() ?? "",
          postal_code: body.pincode?.trim() ?? "",
          country_code: "in",
          is_default_shipping: Boolean(body.isDefault),
        }),
      },
    );

    const list = customer?.addresses ?? [];
    const created = list[list.length - 1];
    return Response.json(created ? addressShape(created) : { ok: true }, { status: 201 });
  } catch (err) {
    return jsonError(400, "CREATE_FAILED", err instanceof Error ? err.message : "Could not save address.");
  }
}
