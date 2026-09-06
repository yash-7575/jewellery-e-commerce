import { createClient } from "@/lib/supabase/server";
import { jsonError } from "@/lib/api-shapes";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ addressId: string }> },
) {
  const { addressId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const { error } = await supabase.from("addresses").delete().eq("id", addressId);
  if (error) return jsonError(400, "DELETE_FAILED", error.message);

  return new Response(null, { status: 204 });
}
