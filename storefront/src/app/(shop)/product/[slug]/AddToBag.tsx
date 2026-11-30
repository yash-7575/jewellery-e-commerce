"use client";

import { useState } from "react";
import Link from "next/link";
import { QuantityStepper } from "@/components";
import { addToCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import VariantSelector from "./VariantSelector";

export interface AddToBagProduct {
  id: string;
  slug: string;
  name: string;
  priceInr: number;
  image: string;
  metal?: string;
  stock: number;
  sizes: string[];
}

export default function AddToBag({ product }: { product: AddToBagProduct }) {
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState<string>(product.sizes[0] ?? "");
  const [added, setAdded] = useState(false);
  const { isSaved, toggle } = useWishlist();

  const saved = isSaved(product.id);
  const outOfStock = product.stock <= 0;
  const max = Math.min(Math.max(product.stock, 1), 10);

  const handleAddToBag = () => {
    if (outOfStock) return;
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceInr: product.priceInr,
      image: product.image,
      quantity,
      metal: product.metal,
      size: size || undefined,
    });
    setAdded(true);
  };

  return (
    <div className="flex flex-col gap-5">
      {product.sizes.length > 0 && (
        <VariantSelector sizes={product.sizes} value={size} onChange={setSize} />
      )}

      <div className="flex flex-wrap items-center gap-4">
        <QuantityStepper value={quantity} onChange={setQuantity} max={max} />
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAddToBag}
          className="inline-flex items-center justify-center rounded-full bg-forest px-7 py-3.5 font-sans text-sm font-medium tracking-[0.04em] text-cream transition-colors hover:bg-forestDark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {outOfStock ? "Out of stock" : "Add to bag"}
        </button>
      </div>

      {added && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-3 rounded-sm border border-forest/20 bg-creamLight px-4 py-3 font-sans text-sm text-ink"
        >
          <span className="font-medium text-forest">Added to bag</span>
          <span className="text-muted">·</span>
          <Link
            href="/cart"
            className="font-medium text-forest underline underline-offset-4 transition-opacity hover:opacity-70"
          >
            View bag →
          </Link>
        </div>
      )}

      <button
        type="button"
        aria-pressed={saved}
        onClick={() => void toggle(product.id)}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-full border border-forest px-5 py-2.5 font-sans text-sm font-medium transition-colors sm:w-auto sm:self-start ${
          saved
            ? "bg-creamDark text-forest"
            : "bg-cream text-forest hover:bg-creamDark"
        }`}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
        {saved ? "Saved in wishlist" : "Add to wishlist"}
      </button>
    </div>
  );
}