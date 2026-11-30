import { cookies } from "next/headers";
import { jsonError } from "@/lib/api-shapes";
import { AUTH_COOKIE_NAME, medusaFetch } from "@/lib/medusa";

interface LoginBody {
  email?: string;
  password?: string;
}

interface MedusaCustomer {
  id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as LoginBody;
  const email = body.email?.trim() ?? "";
  const password = body.password ?? "";

  if (!email || !password) {
    return jsonError(400, "VALIDATION_ERROR", "Email and password are required.");
  }

  try {
    const { token } = await medusaFetch<{ token: string }>("/auth/customer/emailpass", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    const cookieStore = await cookies();
    cookieStore.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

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
  } catch (err) {
    const message = err instanceof Error ? err.message : "Incorrect email or password.";
    return jsonError(401, "INVALID_CREDENTIALS", message);
  }
}
