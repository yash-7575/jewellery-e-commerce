"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, CheckCircle, Trash, Warning } from "@phosphor-icons/react";
import ImageUploader from "@/components/admin/ImageUploader";
import { slugify } from "@/lib/format";
import type { ActionResult, ProductInput } from "@/app/admin/(shell)/products/actions";
import type { CategoryRow, Gemstone, Metal, ProductImage, ProductRow } from "@/lib/supabase/types";

const FIELD =
  "w-full rounded-sm border border-black/15 bg-white/80 px-4 py-3 font-sans text-sm text-ink placeholder:text-muted/80 focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest";

const METALS: Array<{ value: Metal; label: string }> = [
  { value: "22k-gold", label: "22K gold" },
  { value: "rose-gold", label: "Rose gold" },
  { value: "silver", label: "Silver" },
  { value: "platinum", label: "Platinum" },
];

const GEMSTONES: Array<{ value: Gemstone; label: string }> = [
  { value: "none", label: "No stone" },
  { value: "diamond", label: "Diamond" },
  { value: "ruby", label: "Ruby" },
  { value: "emerald", label: "Emerald" },
  { value: "polki", label: "Uncut polki" },
];

const numberOrNull = (value: string): number | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
};

export default function ProductForm({
  product,
  categories,
  onSave,
  onDelete,
}: {
  product: ProductRow | null;
  categories: Pick<CategoryRow, "id" | "name">[];
  onSave: (input: ProductInput) => Promise<ActionResult>;
  onDelete?: (id: string) => Promise<ActionResult>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product?.slug));
  const [subtitle, setSubtitle] = useState(product?.subtitle ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? categories[0]?.id ?? "");
  const [shortDescription, setShortDescription] = useState(product?.short_description ?? "");
  const [longDescription, setLongDescription] = useState(product?.long_description ?? "");
  const [metal, setMetal] = useState<Metal>(product?.metal ?? "22k-gold");
  const [gemstone, setGemstone] = useState<Gemstone>(product?.gemstone ?? "none");
  const [weight, setWeight] = useState(product?.weight_g ? String(product.weight_g) : "");
  const [size, setSize] = useState(product?.size ?? "");
  const [price, setPrice] = useState(product ? String(product.price_inr) : "");
  const [compareAt, setCompareAt] = useState(
    product?.compare_at_inr ? String(product.compare_at_inr) : "",
  );
  const [stock, setStock] = useState(product ? String(product.stock) : "0");
  const [isActive, setIsActive] = useState(product?.is_active ?? true);
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false);
  const [images, setImages] = useState<ProductImage[]>(product?.images ?? []);

  const effectiveSlug = slugTouched ? slug : slugify(name);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setResult(null);

    const input: ProductInput = {
      id: product?.id,
      name,
      slug: effectiveSlug,
      subtitle,
      categoryId: categoryId || null,
      shortDescription,
      longDescription,
      metal,
      gemstone,
      weightG: numberOrNull(weight),
      size,
      priceInr: Number(price),
      compareAtInr: numberOrNull(compareAt),
      stock: Number(stock || 0),
      isActive,
      isFeatured,
      images,
    };

    startTransition(async () => {
      const saved = await onSave(input);
      setResult(saved);
      if (saved.ok) {
        if (!product && saved.id) {
          router.replace(`/admin/products/${saved.id}`);
        }
        router.refresh();
      }
    });
  };

  const handleDelete = async () => {
    if (!product || !onDelete) return;
    setDeleting(true);
    const deleted = await onDelete(product.id);
    if (deleted.ok) {
      router.replace("/admin/products");
      router.refresh();
    } else {
      setResult(deleted);
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="pb-28 lg:pb-8">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1.5 font-sans text-sm text-forest transition-opacity hover:opacity-70"
      >
        <ArrowLeft size={15} />
        The collection
      </Link>

      <h1 className="mt-4 font-serif text-3xl text-ink sm:text-4xl">
        {product ? product.name : "A new piece"}
      </h1>
      <p className="mt-2 font-sans text-sm text-muted">
        {product
          ? "Changes reach the storefront as soon as you save."
          : "Fill in the details, add photographs, and save to publish."}
      </p>

      {result && (
        <p
          role="status"
          className={`mt-6 flex items-start gap-2 rounded-sm border p-3 font-sans text-sm ${
            result.ok
              ? "border-forest/30 bg-forest/5 text-forest"
              : "border-forest/40 bg-white/70 text-forest"
          }`}
        >
          {result.ok ? (
            <CheckCircle size={18} className="mt-0.5 shrink-0" />
          ) : (
            <Warning size={18} className="mt-0.5 shrink-0" />
          )}
          {result.ok ? "Saved. The storefront is up to date." : result.message}
        </p>
      )}

      <div className="mt-10 space-y-12">
        <Section title="Photographs">
          <ImageUploader
            images={images}
            onChange={setImages}
            folder={effectiveSlug || "unfiled"}
          />
        </Section>

        <Section title="The piece" description="Name, category, and the words that sell it.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Name" hint="Shown everywhere on the storefront." className="sm:col-span-2">
              <input
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Genda Marigold Jhumka"
                className={FIELD}
              />
            </Field>

            <Field
              label="Web address"
              hint={`aaranya.in/product/${effectiveSlug || "your-piece"}`}
              className="sm:col-span-2"
            >
              <input
                type="text"
                value={effectiveSlug}
                onChange={(event) => {
                  setSlugTouched(true);
                  setSlug(event.target.value);
                }}
                className={FIELD}
              />
            </Field>

            <Field label="Category">
              <select
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className={FIELD}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Short line" hint="Sits under the name on the product page.">
              <input
                type="text"
                value={subtitle}
                onChange={(event) => setSubtitle(event.target.value)}
                placeholder="22K Gold · Uncut Polki"
                className={FIELD}
              />
            </Field>

            <Field
              label="Card description"
              hint="One sentence, used on listing cards."
              className="sm:col-span-2"
            >
              <textarea
                rows={2}
                value={shortDescription}
                onChange={(event) => setShortDescription(event.target.value)}
                placeholder="Marigold-bright gold, hand-carved into petals that catch the evening."
                className={FIELD}
              />
            </Field>

            <Field
              label="Full description"
              hint="The story on the product page. A short paragraph reads best."
              className="sm:col-span-2"
            >
              <textarea
                rows={6}
                value={longDescription}
                onChange={(event) => setLongDescription(event.target.value)}
                className={FIELD}
              />
            </Field>
          </div>
        </Section>

        <Section title="Craft" description="What it is made of, and how it wears.">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Metal">
              <select
                value={metal}
                onChange={(event) => setMetal(event.target.value as Metal)}
                className={FIELD}
              >
                {METALS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Stone">
              <select
                value={gemstone}
                onChange={(event) => setGemstone(event.target.value as Gemstone)}
                className={FIELD}
              >
                {GEMSTONES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Weight in grams">
              <input
                type="number"
                step="0.1"
                min="0"
                inputMode="decimal"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                placeholder="9.6"
                className={FIELD}
              />
            </Field>

            <Field label="Size" hint="Free text, for example US 7.">
              <input
                type="text"
                value={size}
                onChange={(event) => setSize(event.target.value)}
                placeholder="One size"
                className={FIELD}
              />
            </Field>
          </div>
        </Section>

        <Section title="Price and stock" description="Prices are in whole rupees.">
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Selling price">
              <input
                type="number"
                min="0"
                required
                inputMode="numeric"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="27500"
                className={FIELD}
              />
            </Field>

            <Field label="Compare at" hint="Optional. Shown struck through.">
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={compareAt}
                onChange={(event) => setCompareAt(event.target.value)}
                placeholder="33000"
                className={FIELD}
              />
            </Field>

            <Field label="In stock">
              <input
                type="number"
                min="0"
                required
                inputMode="numeric"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                className={FIELD}
              />
            </Field>
          </div>
        </Section>

        <Section title="Visibility">
          <div className="space-y-3">
            <Toggle
              checked={isActive}
              onChange={setIsActive}
              label="Show on the storefront"
              hint="Turn this off to keep a piece as a draft."
            />
            <Toggle
              checked={isFeatured}
              onChange={setIsFeatured}
              label="Feature this piece"
              hint="Featured pieces lead the collection."
            />
          </div>
        </Section>

        {product && onDelete && (
          <Section title="Remove this piece">
            {confirmingDelete ? (
              <div className="rounded-sm border border-forest/30 bg-white/70 p-4">
                <p className="font-sans text-sm text-ink">
                  Delete {product.name} and its photographs? This cannot be undone.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="rounded-full bg-forest px-5 py-2.5 font-sans text-sm text-cream transition-colors hover:bg-forestDark disabled:opacity-60"
                  >
                    {deleting ? "Deleting" : "Yes, delete it"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="rounded-full border border-black/15 px-5 py-2.5 font-sans text-sm text-ink transition-colors hover:border-forest hover:text-forest"
                  >
                    Keep it
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="inline-flex items-center gap-2 font-sans text-sm text-forest transition-opacity hover:opacity-70"
              >
                <Trash size={16} />
                Delete this piece
              </button>
            )}
          </Section>
        )}
      </div>

      {/* Save stays within thumb reach on a phone and in view on desktop. */}
      <div className="fixed inset-x-0 bottom-[60px] z-20 border-t border-black/10 bg-cream/95 px-4 py-3 backdrop-blur lg:sticky lg:bottom-0 lg:mt-10 lg:px-0 lg:py-4">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-4">
          <p className="hidden font-sans text-xs text-muted sm:block">
            {isActive ? "Visible on the storefront" : "Saved as a draft"}
          </p>
          <div className="flex w-full gap-3 sm:w-auto">
            <Link
              href="/admin/products"
              className="flex-1 rounded-full border border-black/15 px-5 py-3 text-center font-sans text-sm text-ink transition-colors hover:border-forest hover:text-forest sm:flex-none"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={pending}
              className="flex-1 rounded-full bg-forest px-8 py-3 font-sans text-sm text-cream transition-colors hover:bg-forestDark active:scale-[0.98] disabled:opacity-60 sm:flex-none"
            >
              {pending ? "Saving" : product ? "Save changes" : "Publish piece"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-black/10 pt-8 first:border-t-0 first:pt-0">
      <h2 className="font-serif text-xl text-ink">{title}</h2>
      {description && <p className="mt-1 font-sans text-xs text-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  hint,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="font-sans text-xs uppercase tracking-[0.16em] text-muted">{label}</span>
      <div className="mt-2">{children}</div>
      {hint && <span className="mt-1.5 block font-sans text-xs text-muted">{hint}</span>}
    </label>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  hint: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-sm border border-black/10 bg-white/70 p-4">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-forest"
      />
      <span>
        <span className="block font-sans text-sm text-ink">{label}</span>
        <span className="mt-0.5 block font-sans text-xs text-muted">{hint}</span>
      </span>
    </label>
  );
}
