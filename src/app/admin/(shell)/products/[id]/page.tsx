import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import ProductForm from "@/components/admin/ProductForm";
import { deleteProduct, saveProduct } from "../actions";
import type { CategoryRow, ProductRow } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).maybeSingle(),
    supabase.from("categories").select("id, name").order("display_order"),
  ]);

  if (!product) notFound();

  return (
    <ProductForm
      product={product as ProductRow}
      categories={(categories ?? []) as Pick<CategoryRow, "id" | "name">[]}
      onSave={saveProduct}
      onDelete={deleteProduct}
    />
  );
}
