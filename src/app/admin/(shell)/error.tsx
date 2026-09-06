"use client";

import { Warning } from "@phosphor-icons/react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <Warning size={32} weight="regular" className="mx-auto text-forest" />
      <h1 className="mt-4 font-serif text-2xl text-ink">Something broke back here</h1>
      <p className="mt-3 font-sans text-sm leading-relaxed text-muted">
        {error.message || "The atelier desk could not load that view."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-full bg-forest px-6 py-3 font-sans text-sm text-cream transition-colors hover:bg-forestDark active:scale-[0.98]"
      >
        Try again
      </button>
    </div>
  );
}
