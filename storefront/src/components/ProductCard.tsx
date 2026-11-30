"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { addToCart } from "@/lib/cart";
import WishlistButton from "./WishlistButton";
import PriceTag from "./PriceTag";
import type { Product } from "./types";

export default function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const [added, setAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const outOfStock = product.stock <= 0;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleAddToBag = () => {
    if (outOfStock) return;
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceInr: product.priceInr,
      image: product.images[0] ?? "",
      quantity: 1,
      metal: product.metal,
    });
    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className="group relative flex flex-col bg-cream">
      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-creamDark">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            priority={priority}
          />
        </div>
      </Link>
      <WishlistButton productId={product.id} />
      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="font-serif text-lg font-medium text-ink">
          <Link href={`/product/${product.slug}`} className="transition-opacity hover:opacity-70">
            {product.name}
          </Link>
        </h3>
        <p className="mt-0.5 font-sans text-xs uppercase tracking-widest text-muted">
          {product.metal} · {product.weightGrams}g
        </p>
        <div className="mt-1">
          <PriceTag amountInr={product.priceInr} compareAt={product.compareAtInr} size="sm" />
        </div>
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAddToBag}
          className={`mt-3 w-full rounded-full border px-4 py-2 font-sans text-xs font-medium tracking-[0.06em] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            added
              ? "border-forest bg-forest text-cream"
              : "border-forest/80 bg-cream text-forest hover:bg-forest hover:text-cream"
          }`}
        >
          {outOfStock ? "Out of stock" : added ? "Added to bag ✓" : "Add to bag"}
        </button>
      </div>
    </article>
  );
}