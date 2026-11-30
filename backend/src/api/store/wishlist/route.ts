import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { WISHLIST_MODULE } from "../../../modules/wishlist";
import type WishlistModuleService from "../../../modules/wishlist/service";

interface WishlistPostBody {
  product_id?: string;
}

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const customerId = req.auth_context?.actor_id;
  if (!customerId) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const wishlistService: WishlistModuleService = req.scope.resolve(WISHLIST_MODULE);
  const items = await wishlistService.listWishlistItems(
    { customer_id: customerId },
    { order: { created_at: "DESC" } },
  );

  res.json({ items, count: items.length });
}

export async function POST(
  req: AuthenticatedMedusaRequest<WishlistPostBody>,
  res: MedusaResponse,
) {
  const customerId = req.auth_context?.actor_id;
  if (!customerId) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const productId = typeof req.body?.product_id === "string" ? req.body.product_id.trim() : "";
  if (!productId) {
    res.status(400).json({ message: "product_id is required." });
    return;
  }

  const wishlistService: WishlistModuleService = req.scope.resolve(WISHLIST_MODULE);
  const existing = await wishlistService.listWishlistItems({
    customer_id: customerId,
    product_id: productId,
  });

  if (existing.length > 0) {
    res.status(200).json({ item: existing[0] });
    return;
  }

  const created = await wishlistService.createWishlistItems({
    customer_id: customerId,
    product_id: productId,
  });

  res.status(201).json({ item: created });
}
