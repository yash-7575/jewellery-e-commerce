import { jsonError } from "@/lib/api-shapes";
import { medusaFetch } from "@/lib/medusa";

interface ResetBody {
  action?: "request" | "confirm";
  email?: string;
  token?: string;
  password?: string;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as ResetBody;

  if (body.action === "request") {
    const email = body.email?.trim() ?? "";
    if (!email) return jsonError(400, "VALIDATION_ERROR", "Email is required.");
    try {
      await medusaFetch("/auth/customer/emailpass/reset-password", {
        method: "POST",
        body: JSON.stringify({ identifier: email }),
      });
      return Response.json({ ok: true });
    } catch (err) {
      return jsonError(
        400,
        "RESET_FAILED",
        err instanceof Error ? err.message : "Could not start password reset.",
      );
    }
  }

  if (body.action === "confirm") {
    const email = body.email?.trim() ?? "";
    const token = body.token?.trim() ?? "";
    const password = body.password ?? "";
    if (!email || !token || !password) {
      return jsonError(400, "VALIDATION_ERROR", "Email, reset token, and password are required.");
    }
    try {
      await medusaFetch("/auth/customer/emailpass/update", {
        method: "POST",
        token,
        body: JSON.stringify({ email, password }),
      });
      return Response.json({ ok: true });
    } catch (err) {
      return jsonError(
        400,
        "RESET_FAILED",
        err instanceof Error ? err.message : "Could not update password.",
      );
    }
  }

  return jsonError(400, "VALIDATION_ERROR", "Invalid reset action.");
}
