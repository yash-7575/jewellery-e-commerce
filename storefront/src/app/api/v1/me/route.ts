import { cookies } from "next/headers";
import { jsonError } from "@/lib/api-shapes";
import { AUTH_COOKIE_NAME, medusaFetch } from "@/lib/medusa";

interface MedusaCustomer {
  id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  created_at?: string;
}

const mapProfile = (c: MedusaCustomer) => ({
  userId: c.id,
  email: c.email,
  name: [c.first_name, c.last_name].filter(Boolean).join(" ").trim(),
  phone: c.phone ?? "",
  isAdmin: false,
  createdAt: c.created_at ?? new Date().toISOString(),
});

export async function GET() {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  try {
    const { customer } = await medusaFetch<{ customer: MedusaCustomer }>("/store/customers/me", {
      token,
    });
    return Response.json(mapProfile(customer));
  } catch (err) {
    return jsonError(401, "UNAUTHORIZED", err instanceof Error ? err.message : "Unauthorized.");
  }
}

export async function PATCH(request: Request) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    phone?: string;
  };

  const payload: Record<string, unknown> = {};
  if (body.name !== undefined) {
    const parts = body.name.trim().split(/\s+/).filter(Boolean);
    payload.first_name = parts[0] ?? "";
    payload.last_name = parts.slice(1).join(" ");
  }
  if (body.phone !== undefined) {
    payload.phone = body.phone.trim();
  }

  try {
    const { customer } = await medusaFetch<{ customer: MedusaCustomer }>("/store/customers/me", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    });
    return Response.json(mapProfile(customer));
  } catch (err) {
    return jsonError(400, "UPDATE_FAILED", err instanceof Error ? err.message : "Update failed.");
  }
}
