import { createClient } from "@/lib/supabase/server";
import { jsonError } from "@/lib/api-shapes";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, string>;

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const message = (body.message ?? "").trim();

  if (!name) return jsonError(400, "VALIDATION_ERROR", "Name is required.", "name");
  if (!email.includes("@")) return jsonError(400, "VALIDATION_ERROR", "A valid email is required.", "email");
  if (message.length < 10) {
    return jsonError(400, "VALIDATION_ERROR", "Please write a little more.", "message");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert({
    name,
    email,
    phone: (body.phone ?? "").trim() || null,
    subject: (body.subject ?? "").trim() || null,
    message,
  });

  if (error) return jsonError(500, "CREATE_FAILED", error.message);
  return Response.json({ received: true }, { status: 202 });
}
