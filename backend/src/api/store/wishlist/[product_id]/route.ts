import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { WISHLIST_MODULE } from "../../../../modules/wishlist";
import type WishlistModuleService from "../../../../modules/wishlist/service";

export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const customerId = req.auth_context?.actor_id;
  if (!customerId) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const productId = req.params.product_id;
  const wishlistService: WishlistModuleService = req.scope.resolve(WISHLIST_MODULE);
  const existing = await wishlistService.listWishlistItems({
    customer_id: customerId,
    product_id: productId,
  });

  if (existing.length > 0) {
    await wishlistService.deleteWishlistItems(existing.map((entry) => entry.id));
  }

  res.status(200).json({ product_id: productId, deleted: true });
}
