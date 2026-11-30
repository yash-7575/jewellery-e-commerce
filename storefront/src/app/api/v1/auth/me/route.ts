import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME, medusaFetch } from "@/lib/medusa";

interface MedusaCustomer {
  id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return Response.json({ user: null });

  try {
    const { customer } = await medusaFetch<{ customer: MedusaCustomer }>("/store/customers/me", {
      token,
    });
    const name = [customer.first_name, customer.last_name].filter(Boolean).join(" ").trim();
    return Response.json({
      user: {
        userId: customer.id,
        email: customer.email,
        name: name || undefined,
        emailVerified: true,
      },
    });
  } catch {
    return Response.json({ user: null });
  }
}
