import Link from "next/link";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import { requireAdmin } from "@/lib/admin";
import ProductTable from "@/components/admin/ProductTable";
import type { CategoryRow, ProductRow } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const { supabase } = await requireAdmin();

  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, slug, name, subtitle, price_inr, stock, is_active, is_featured, images, category_id, updated_at",
      )
      .order("updated_at", { ascending: false }),
    supabase.from("categories").select("id, name, slug").order("display_order"),
  ]);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-ink sm:text-4xl">The collection</h1>
          <p className="mt-2 font-sans text-sm text-muted">
            {(products ?? []).length} pieces. Edit one to change its photographs, copy, or price.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 font-sans text-sm text-cream transition-colors hover:bg-forestDark active:scale-[0.98]"
        >
          <Plus size={16} weight="bold" />
          Add a piece
        </Link>
      </header>

      <ProductTable
        products={(products ?? []) as ProductRow[]}
        categories={(categories ?? []) as Pick<CategoryRow, "id" | "name" | "slug">[]}
      />
    </div>
  );
}
