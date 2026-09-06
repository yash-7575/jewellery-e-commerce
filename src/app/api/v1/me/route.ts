import { createClient } from "@/lib/supabase/server";
import { jsonError } from "@/lib/api-shapes";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, full_name, phone, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  return Response.json({
    userId: user.id,
    email: profile?.email ?? user.email ?? "",
    name: profile?.full_name ?? "",
    phone: profile?.phone ?? "",
    isAdmin: profile?.role === "admin",
    createdAt: profile?.created_at ?? user.created_at,
  });
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    phone?: string;
  };

  const { data, error } = await supabase
    .from("profiles")
    .update({
      ...(body.name !== undefined ? { full_name: body.name } : {}),
      ...(body.phone !== undefined ? { phone: body.phone } : {}),
    })
    .eq("id", user.id)
    .select("email, full_name, phone, role, created_at")
    .single();

  if (error) return jsonError(400, "UPDATE_FAILED", error.message);

  return Response.json({
    userId: user.id,
    email: data.email ?? user.email ?? "",
    name: data.full_name ?? "",
    phone: data.phone ?? "",
    isAdmin: data.role === "admin",
    createdAt: data.created_at,
  });
}
