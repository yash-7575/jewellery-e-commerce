import { requireAdmin } from "@/lib/admin";
import ProductForm from "@/components/admin/ProductForm";
import { saveProduct } from "../actions";
import type { CategoryRow } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const { supabase } = await requireAdmin();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("display_order");

  return (
    <ProductForm
      product={null}
      categories={(categories ?? []) as Pick<CategoryRow, "id" | "name">[]}
      onSave={saveProduct}
    />
  );
}
