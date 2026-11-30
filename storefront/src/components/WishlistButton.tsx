"use client";

import { useWishlist } from "@/lib/wishlist";

export default function WishlistButton({ productId }: { productId: string }) {
  const { isSaved, toggle } = useWishlist();
  const filled = isSaved(productId);

  return (
    <button
      type="button"
      aria-label={filled ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={filled}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void toggle(productId);
      }}
      className="absolute right-2 top-2 rounded-full bg-cream/80 p-2 backdrop-blur transition-opacity hover:opacity-80"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-forest"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  );
}