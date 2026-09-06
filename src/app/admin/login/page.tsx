import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import AdminLoginForm from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Atelier desk sign in — AARANYA",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="grid min-h-[100dvh] bg-cream lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden lg:block">
        <Image
          src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1400&h=1800&q=80"
          alt="Hand-woven 22K gold bangles resting on raw silk"
          fill
          priority
          sizes="55vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-cream">
          <p className="font-serif text-3xl leading-tight">
            The atelier <span className="font-serif-i">desk</span>
          </p>
          <p className="mt-3 max-w-sm font-sans text-sm leading-relaxed text-cream/85">
            Where the collection is written. Add pieces, set prices, and follow every
            order from Jaipur.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-14 sm:px-10">
        <div className="w-full max-w-sm">
          <p className="font-serif text-2xl tracking-[0.35em] text-ink">AARANYA</p>
          <h1 className="mt-8 font-serif text-3xl text-ink">
            Sign in to the <span className="font-serif-i">desk</span>
          </h1>
          <p className="mt-3 font-sans text-sm leading-relaxed text-muted">
            Only accounts with atelier access can open this area.
          </p>

          <Suspense
            fallback={<div className="mt-8 h-64 animate-pulse rounded-sm bg-creamDark" />}
          >
            <AdminLoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
