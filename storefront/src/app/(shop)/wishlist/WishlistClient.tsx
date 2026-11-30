"use client";

import { useEffect, useMemo, useState } from "react";
import { EmptyState, ListSkeleton, ProductCard } from "@/components";
import type { Product } from "@/components/types";
import { getAllProducts } from "@/lib/api";
import { getJsonAuth } from "@/lib/auth";
import { useWishlist } from "@/lib/wishlist";

interface WishlistItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  currency?: string;
  imageUrl: string;
  addedAt?: string;
  inStock?: boolean;
}

interface WishlistResponse {
  items?: WishlistItem[];
  count?: number;
}

type Source = "loading" | "server" | "guest";

const toProduct = (item: WishlistItem): Product => ({
  id: item.productId,
  slug: item.slug,
  name: item.name,
  category: "",
  metal: "one gram gold",
  gemstone: "none",
  weightGrams: 0,
  priceInr: item.price,
  stock: item.inStock === false ? 0 : 5,
  shortDescription: "",
  longDescription: "",
  images: item.imageUrl ? [item.imageUrl] : [],
  createdAt: item.addedAt ?? new Date().toISOString(),
  popularity: 0,
});

export default function WishlistClient() {
  const { ids, ready: wishlistReady } = useWishlist();
  const [source, setSource] = useState<Source>("loading");
  const [serverItems, setServerItems] = useState<WishlistItem[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await getJsonAuth<WishlistResponse>("/v1/wishlist");
        if (!cancelled) {
          setServerItems(data.items ?? []);
          setSource("server");
        }
      } catch {
        // Guest visitor (401) or API unavailable: fall back cleanly to local wishlist IDs + catalog
        try {
          const allProducts = await getAllProducts();
          if (!cancelled) {
            setCatalogProducts(allProducts);
            setSource("guest");
          }
        } catch {
          if (!cancelled) {
            setCatalogProducts([]);
            setSource("guest");
          }
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const products = useMemo<Product[]>(() => {
    if (source === "server") {
      return serverItems.map(toProduct);
    }
    if (source === "guest") {
      const byId = new Map(catalogProducts.map((product) => [product.id, product]));
      return ids
        .map((id) => byId.get(id))
        .filter((product): product is Product => Boolean(product));
    }
    return [];
  }, [source, serverItems, catalogProducts, ids]);

  if (source === "loading" || (source === "guest" && !wishlistReady)) {
    return (
      <div className="mt-10">
        <ListSkeleton count={6} />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        title="Your wishlist is empty"
        body="Save pieces as you wander the collection, then return to them here."
        cta={{ label: "Explore the collection", href: "/shop" }}
      />
    );
  }

  return (
    <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}