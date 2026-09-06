import { createClient } from "@/lib/supabase/server";
import { jsonError } from "@/lib/api-shapes";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ productId: string }> },
) {
  const { productId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const { error } = await supabase
    .from("wishlist_items")
    .delete()
    .eq("user_id", user.id)
    .eq("product_id", productId);

  if (error) return jsonError(400, "DELETE_FAILED", error.message);
  return new Response(null, { status: 204 });
}
