"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MagnifyingGlass, PencilSimple } from "@phosphor-icons/react";
import { formatInr } from "@/lib/format";
import type { CategoryRow, ProductRow } from "@/lib/supabase/types";

type ListProduct = Pick<
  ProductRow,
  | "id"
  | "slug"
  | "name"
  | "subtitle"
  | "price_inr"
  | "stock"
  | "is_active"
  | "is_featured"
  | "images"
  | "category_id"
>;

type Filter = "all" | "live" | "hidden" | "out";

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "All" },
  { id: "live", label: "Live" },
  { id: "hidden", label: "Hidden" },
  { id: "out", label: "Out of stock" },
];

export default function ProductTable({
  products,
  categories,
}: {
  products: ListProduct[];
  categories: Pick<CategoryRow, "id" | "name" | "slug">[];
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const categoryName = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      if (filter === "live" && !product.is_active) return false;
      if (filter === "hidden" && product.is_active) return false;
      if (filter === "out" && product.stock > 0) return false;
      if (!needle) return true;
      return (
        product.name.toLowerCase().includes(needle) ||
        product.slug.toLowerCase().includes(needle) ||
        (product.subtitle ?? "").toLowerCase().includes(needle)
      );
    });
  }, [products, query, filter]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block sm:w-72">
          <span className="sr-only">Search pieces</span>
          <MagnifyingGlass
            size={17}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name"
            className="w-full rounded-full border border-black/15 bg-white/70 py-2.5 pl-10 pr-4 font-sans text-sm text-ink placeholder:text-muted/80 focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
          />
        </label>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {FILTERS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setFilter(option.id)}
              aria-pressed={filter === option.id}
              className={`shrink-0 rounded-full border px-4 py-2 font-sans text-xs transition-colors ${
                filter === option.id
                  ? "border-forest bg-forest text-cream"
                  : "border-black/15 text-muted hover:border-forest hover:text-forest"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 border border-dashed border-black/15 bg-white/50 px-6 py-14 text-center font-sans text-sm text-muted">
          {products.length === 0
            ? "The collection is empty. Add your first piece to see it on the storefront."
            : "No piece matches that search."}
        </p>
      ) : (
        <>
          {/* Mobile: one card per piece, thumb-sized tap targets */}
          <ul className="mt-6 space-y-3 lg:hidden">
            {visible.map((product) => (
              <li key={product.id}>
                <Link
                  href={`/admin/products/${product.id}`}
                  className="flex gap-4 rounded-sm border border-black/5 bg-white/70 p-3 transition-colors active:bg-white"
                >
                  <Thumb product={product} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-sans text-sm text-ink">{product.name}</p>
                    <p className="truncate font-sans text-xs text-muted">
                      {categoryName.get(product.category_id ?? "") ?? "Uncategorised"}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-sans text-sm text-ink">
                        {formatInr(product.price_inr)}
                      </span>
                      <StockLabel stock={product.stock} />
                      {!product.is_active && <HiddenLabel />}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {/* Desktop: a scannable table */}
          <table className="mt-6 hidden w-full border-collapse lg:table">
            <thead>
              <tr className="border-b border-black/10 text-left font-sans text-xs uppercase tracking-[0.15em] text-muted">
                <th scope="col" className="py-3 pr-4 font-normal">Piece</th>
                <th scope="col" className="py-3 pr-4 font-normal">Category</th>
                <th scope="col" className="py-3 pr-4 font-normal">Price</th>
                <th scope="col" className="py-3 pr-4 font-normal">Stock</th>
                <th scope="col" className="py-3 pr-4 font-normal">Status</th>
                <th scope="col" className="py-3 font-normal">
                  <span className="sr-only">Edit</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {visible.map((product) => (
                <tr key={product.id} className="transition-colors hover:bg-white/60">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <Thumb product={product} />
                      <div className="min-w-0">
                        <p className="truncate font-sans text-sm text-ink">{product.name}</p>
                        <p className="truncate font-sans text-xs text-muted">{product.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-sans text-sm text-muted">
                    {categoryName.get(product.category_id ?? "") ?? "Uncategorised"}
                  </td>
                  <td className="py-3 pr-4 font-sans text-sm text-ink">
                    {formatInr(product.price_inr)}
                  </td>
                  <td className="py-3 pr-4">
                    <StockLabel stock={product.stock} />
                  </td>
                  <td className="py-3 pr-4">
                    {product.is_active ? (
                      <span className="font-sans text-sm text-forest">Live</span>
                    ) : (
                      <HiddenLabel />
                    )}
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="inline-flex items-center gap-1.5 font-sans text-sm text-forest transition-opacity hover:opacity-70"
                    >
                      <PencilSimple size={15} />
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

function Thumb({ product }: { product: ListProduct }) {
  const image = product.images?.[0]?.url;
  return (
    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-sm bg-creamDark">
      {image && (
        <Image
          src={image}
          alt=""
          fill
          sizes="56px"
          className="object-cover"
          unoptimized={image.startsWith("data:")}
        />
      )}
    </div>
  );
}

function StockLabel({ stock }: { stock: number }) {
  if (stock === 0) {
    return <span className="font-sans text-sm text-ink">Out of stock</span>;
  }
  return (
    <span className={`font-sans text-sm ${stock <= 3 ? "text-forest" : "text-muted"}`}>
      {stock} in stock
    </span>
  );
}

function HiddenLabel() {
  return <span className="font-sans text-sm text-muted">Hidden</span>;
}
