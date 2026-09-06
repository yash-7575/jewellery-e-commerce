import { createClient } from "@/lib/supabase/server";
import { addressShape, jsonError } from "@/lib/api-shapes";
import type { AddressRow } from "@/lib/supabase/types";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const { data, error } = await supabase
    .from("addresses")
    .select("*")
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) return jsonError(500, "READ_FAILED", error.message);

  const items = ((data ?? []) as AddressRow[]).map(addressShape);
  return Response.json({ items, count: items.length });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const body = (await request.json().catch(() => ({}))) as Record<string, string | boolean>;

  const required = ["recipient", "phone", "line1", "city", "state", "pincode"];
  for (const field of required) {
    if (!String(body[field] ?? "").trim()) {
      return jsonError(400, "VALIDATION_ERROR", `${field} is required.`, field);
    }
  }

  if (body.isDefault) {
    await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  }

  const { data, error } = await supabase
    .from("addresses")
    .insert({
      user_id: user.id,
      label: String(body.label ?? "Home"),
      full_name: String(body.recipient),
      phone: String(body.phone),
      line1: String(body.line1),
      line2: String(body.line2 ?? "") || null,
      city: String(body.city),
      state: String(body.state),
      pincode: String(body.pincode),
      country: String(body.country ?? "India"),
      is_default: Boolean(body.isDefault),
    })
    .select("*")
    .single();

  if (error) return jsonError(400, "CREATE_FAILED", error.message);
  return Response.json(addressShape(data as AddressRow), { status: 201 });
}
