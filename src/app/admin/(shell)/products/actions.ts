"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/format";
import type { Gemstone, Metal, ProductImage } from "@/lib/supabase/types";

export interface ProductInput {
  id?: string;
  name: string;
  slug: string;
  subtitle: string;
  categoryId: string | null;
  shortDescription: string;
  longDescription: string;
  metal: Metal;
  gemstone: Gemstone;
  weightG: number | null;
  priceInr: number;
  compareAtInr: number | null;
  stock: number;
  size: string;
  isActive: boolean;
  isFeatured: boolean;
  images: ProductImage[];
}

export interface ActionResult {
  ok: boolean;
  message?: string;
  field?: string;
  id?: string;
}

/** Storefront surfaces that show catalog data, refreshed after every write. */
function revalidateStorefront() {
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/shop/[category]", "page");
  revalidatePath("/product/[slug]", "page");
  revalidatePath("/search");
  revalidatePath("/admin/products");
}

export async function saveProduct(input: ProductInput): Promise<ActionResult> {
  const supabase = await createClient();

  const name = input.name.trim();
  if (!name) return { ok: false, message: "A piece needs a name.", field: "name" };

  const slug = slugify(input.slug || name);
  if (!slug) return { ok: false, message: "That name cannot become a web address.", field: "slug" };

  if (!Number.isFinite(input.priceInr) || input.priceInr < 0) {
    return { ok: false, message: "Enter a price in whole rupees.", field: "priceInr" };
  }
  if (input.compareAtInr !== null && input.compareAtInr <= input.priceInr) {
    return {
      ok: false,
      message: "The compare-at price should be higher than the selling price.",
      field: "compareAtInr",
    };
  }
  if (!Number.isFinite(input.stock) || input.stock < 0) {
    return { ok: false, message: "Stock cannot be negative.", field: "stock" };
  }

  const row = {
    name,
    slug,
    subtitle: input.subtitle.trim() || null,
    category_id: input.categoryId,
    short_description: input.shortDescription.trim() || null,
    long_description: input.longDescription.trim() || null,
    metal: input.metal,
    gemstone: input.gemstone,
    weight_g: input.weightG,
    price_inr: Math.round(input.priceInr),
    compare_at_inr: input.compareAtInr === null ? null : Math.round(input.compareAtInr),
    stock: Math.round(input.stock),
    size: input.size.trim() || null,
    is_active: input.isActive,
    is_featured: input.isFeatured,
    images: input.images,
    tags: [input.metal, input.gemstone],
  };

  const query = input.id
    ? supabase.from("products").update(row).eq("id", input.id).select("id").single()
    : supabase.from("products").insert(row).select("id").single();

  const { data, error } = await query;

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        message: "Another piece already uses that web address. Try a different one.",
        field: "slug",
      };
    }
    return { ok: false, message: error.message };
  }

  revalidateStorefront();
  return { ok: true, id: (data as { id: string }).id };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select("images")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };

  // Uploaded photographs are only referenced by this piece, so clear them too.
  const paths = (((product?.images ?? []) as ProductImage[]) ?? [])
    .map((image) => image.path)
    .filter((path): path is string => Boolean(path));

  if (paths.length > 0) {
    await supabase.storage.from("product-images").remove(paths);
  }

  revalidateStorefront();
  return { ok: true };
}

export async function setProductActive(id: string, isActive: boolean): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("products").update({ is_active: isActive }).eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidateStorefront();
  return { ok: true };
}
