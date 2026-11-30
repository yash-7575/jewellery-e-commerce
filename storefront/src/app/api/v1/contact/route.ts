import { jsonError } from "@/lib/api-shapes";
import { medusaFetch } from "@/lib/medusa";

interface ContactBody {
  name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as ContactBody;
  if (!body.name?.trim() || !body.email?.trim() || !body.message?.trim()) {
    return jsonError(400, "VALIDATION_ERROR", "Name, email, and message are required.");
  }

  try {
    const data = await medusaFetch("/store/contact", {
      method: "POST",
      body: JSON.stringify({
        name: body.name.trim(),
        email: body.email.trim(),
        phone: body.phone?.trim() || undefined,
        subject: body.subject?.trim() || undefined,
        message: body.message.trim(),
      }),
    });
    return Response.json(data, { status: 201 });
  } catch (err) {
    return jsonError(
      400,
      "SUBMIT_FAILED",
      err instanceof Error ? err.message : "Could not send message.",
    );
  }
}
