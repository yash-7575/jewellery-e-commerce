"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ImageSquare,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import type { ProductImage } from "@/lib/supabase/types";

const BUCKET = "product-images";
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/avif"];

const extensionFor = (file: File): string => {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;
  return file.type.split("/")[1] ?? "jpg";
};

export default function ImageUploader({
  images,
  onChange,
  folder,
}: {
  images: ProductImage[];
  onChange: (images: ProductImage[]) => void;
  /** Storage prefix, usually the product slug. */
  folder: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      setError(null);

      const files = Array.from(fileList);
      const rejected = files.find(
        (file) => !ACCEPTED.includes(file.type) || file.size > MAX_BYTES,
      );
      if (rejected) {
        setError(
          rejected.size > MAX_BYTES
            ? `${rejected.name} is larger than 10 MB. Please compress it first.`
            : `${rejected.name} is not a JPG, PNG, WebP, or AVIF image.`,
        );
        return;
      }

      const supabase = createClient();
      setUploading(files.length);
      const uploaded: ProductImage[] = [];

      for (const file of files) {
        const path = `${folder || "unfiled"}/${crypto.randomUUID()}.${extensionFor(file)}`;
        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(path, file, { cacheControl: "31536000", upsert: false });

        if (uploadError) {
          setError(`Could not upload ${file.name}. ${uploadError.message}`);
          setUploading(0);
          if (uploaded.length > 0) onChange([...images, ...uploaded]);
          return;
        }

        const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
        uploaded.push({ url: data.publicUrl, path, alt: null });
        setUploading((count) => count - 1);
      }

      setUploading(0);
      onChange([...images, ...uploaded]);
      if (inputRef.current) inputRef.current.value = "";
    },
    [folder, images, onChange],
  );

  const remove = async (index: number) => {
    const image = images[index];
    onChange(images.filter((_, position) => position !== index));
    if (image.path) {
      await createClient().storage.from(BUCKET).remove([image.path]);
    }
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const setAlt = (index: number, alt: string) => {
    const next = [...images];
    next[index] = { ...next[index], alt: alt || null };
    onChange(next);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl text-ink">Photographs</h2>
          <p className="mt-1 font-sans text-xs text-muted">
            The first image is the one shoppers see first. JPG, PNG, WebP, or AVIF up to 10 MB.
          </p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading > 0}
          className="inline-flex items-center gap-2 rounded-full border border-forest px-5 py-2.5 font-sans text-sm text-forest transition-colors hover:bg-forest hover:text-cream active:scale-[0.98] disabled:opacity-50"
        >
          <UploadSimple size={16} weight="bold" />
          {uploading > 0 ? `Uploading ${uploading}` : "Add photos"}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(",")}
        multiple
        onChange={(event) => handleFiles(event.target.files)}
        className="sr-only"
      />

      {error && (
        <p role="alert" className="mt-4 rounded-sm border border-forest/30 bg-white/70 p-3 font-sans text-sm text-forest">
          {error}
        </p>
      )}

      {images.length === 0 && uploading === 0 ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 flex w-full flex-col items-center gap-2 rounded-sm border border-dashed border-black/20 bg-white/50 px-6 py-12 transition-colors hover:border-forest hover:bg-white/70"
        >
          <ImageSquare size={26} weight="regular" className="text-muted" />
          <span className="font-sans text-sm text-ink">Add the first photograph</span>
          <span className="font-sans text-xs text-muted">
            Tap to choose from your phone or camera roll
          </span>
        </button>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => (
            <li key={image.path ?? image.url} className="rounded-sm border border-black/5 bg-white/70 p-2">
              <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-creamDark">
                <Image
                  src={image.url}
                  alt={image.alt ?? ""}
                  fill
                  sizes="(max-width: 640px) 45vw, 220px"
                  className="object-cover"
                />
                {index === 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-forest px-2.5 py-1 font-sans text-[10px] uppercase tracking-[0.12em] text-cream">
                    Cover
                  </span>
                )}
              </div>

              <div className="mt-2 flex items-center justify-between">
                <div className="flex gap-1">
                  <IconButton
                    label="Move earlier"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowLeft size={15} />
                  </IconButton>
                  <IconButton
                    label="Move later"
                    disabled={index === images.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowRight size={15} />
                  </IconButton>
                </div>
                <IconButton label="Remove photograph" onClick={() => remove(index)}>
                  <Trash size={15} />
                </IconButton>
              </div>

              <label className="mt-2 block">
                <span className="sr-only">Describe this photograph</span>
                <input
                  type="text"
                  value={image.alt ?? ""}
                  onChange={(event) => setAlt(index, event.target.value)}
                  placeholder="Describe it"
                  className="w-full rounded-sm border border-black/10 bg-creamLight px-2 py-1.5 font-sans text-xs text-ink placeholder:text-muted/80 focus:border-forest focus:outline-none"
                />
              </label>
            </li>
          ))}

          {uploading > 0 &&
            Array.from({ length: uploading }).map((_, index) => (
              <li
                key={`pending-${index}`}
                className="rounded-sm border border-black/5 bg-white/70 p-2"
              >
                <div className="aspect-[3/4] animate-pulse rounded-sm bg-creamDark" />
                <p className="mt-2 text-center font-sans text-xs text-muted">Uploading</p>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}

function IconButton({
  children,
  label,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 items-center justify-center rounded-sm border border-black/10 text-ink transition-colors hover:border-forest hover:text-forest disabled:opacity-30 disabled:hover:border-black/10 disabled:hover:text-ink"
    >
      {children}
    </button>
  );
}
