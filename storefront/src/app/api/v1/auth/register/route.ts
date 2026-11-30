import { cookies } from "next/headers";
import { jsonError } from "@/lib/api-shapes";
import { AUTH_COOKIE_NAME, medusaFetch } from "@/lib/medusa";

interface RegisterBody {
  email?: string;
  password?: string;
  name?: string;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as RegisterBody;
  const email = body.email?.trim() ?? "";
  const password = body.password ?? "";
  const fullName = body.name?.trim() ?? "";

  if (!email || !password) {
    return jsonError(400, "VALIDATION_ERROR", "Email and password are required.");
  }

  const parts = fullName.split(/\s+/).filter(Boolean);
  const firstName = parts[0] ?? "";
  const lastName = parts.slice(1).join(" ");

  try {
    // 1. Obtain registration token
    const { token: regToken } = await medusaFetch<{ token: string }>(
      "/auth/customer/emailpass/register",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
    );

    // 2. Create customer profile in Medusa
    await medusaFetch("/store/customers", {
      method: "POST",
      token: regToken,
      body: JSON.stringify({
        email,
        first_name: firstName,
        last_name: lastName,
      }),
    });

    // 3. Exchange credentials for a full customer session token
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

    return Response.json({ ok: true, email }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create that account.";
    return jsonError(400, "REGISTER_FAILED", message);
  }
}
