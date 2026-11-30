import { cookies } from "next/headers";
import { jsonError } from "@/lib/api-shapes";
import { AUTH_COOKIE_NAME, medusaFetch } from "@/lib/medusa";

interface Params {
  params: Promise<{ productId: string }>;
}

export async function DELETE(_request: Request, { params }: Params) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return jsonError(401, "UNAUTHORIZED", "Authentication required.");

  const { productId } = await params;
  try {
    await medusaFetch(`/store/wishlist/${encodeURIComponent(productId)}`, {
      method: "DELETE",
      token,
    });
    return Response.json({ deleted: true });
  } catch (err) {
    return jsonError(
      400,
      "DELETE_FAILED",
      err instanceof Error ? err.message : "Could not remove from wishlist.",
    );
  }
}
