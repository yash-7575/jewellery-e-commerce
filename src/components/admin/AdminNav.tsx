"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChartPieSlice,
  Envelope,
  Diamond,
  Receipt,
  SignOut,
  Storefront,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";

const LINKS = [
  { href: "/admin", label: "Overview", icon: ChartPieSlice },
  { href: "/admin/products", label: "Pieces", icon: Diamond },
  { href: "/admin/orders", label: "Orders", icon: Receipt },
  { href: "/admin/messages", label: "Messages", icon: Envelope },
] as const;

const isActive = (pathname: string, href: string): boolean =>
  href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

function SignOutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleSignOut = async () => {
    setBusy(true);
    await createClient().auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <button type="button" onClick={handleSignOut} disabled={busy} className={className}>
      <SignOut size={18} weight="regular" />
      {busy ? "Signing out" : "Sign out"}
    </button>
  );
}

/** Desktop rail. Hidden below lg, where the bottom bar takes over. */
export function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-forestDark px-5 py-7 lg:flex">
      <Link href="/admin" className="font-serif text-xl tracking-[0.35em] text-cream">
        AARANYA
      </Link>
      <p className="mt-1 font-sans text-[11px] uppercase tracking-[0.2em] text-cream/45">
        Atelier desk
      </p>

      <nav className="mt-9 flex flex-1 flex-col gap-1">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-sm px-3 py-2.5 font-sans text-sm transition-colors ${
                active
                  ? "bg-cream text-forestDark"
                  : "text-cream/75 hover:bg-cream/10 hover:text-cream"
              }`}
            >
              <Icon size={19} weight={active ? "fill" : "regular"} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 border-t border-cream/15 pt-5">
        <p className="truncate font-sans text-xs text-cream/60" title={email}>
          {email}
        </p>
        <div className="mt-3 flex flex-col gap-2">
          <Link
            href="/"
            className="flex items-center gap-2 font-sans text-xs text-cream/70 transition-opacity hover:opacity-70"
          >
            <Storefront size={16} weight="regular" />
            View storefront
          </Link>
          <SignOutButton className="flex items-center gap-2 font-sans text-xs text-cream/70 transition-opacity hover:opacity-70 disabled:opacity-40" />
        </div>
      </div>
    </aside>
  );
}

/** Mobile chrome: a sticky title bar plus a thumb-reachable tab bar. */
export function AdminMobileBars({ email }: { email: string }) {
  const pathname = usePathname();
  const current = LINKS.find(({ href }) => isActive(pathname, href));

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-black/5 bg-cream/95 px-4 py-3 backdrop-blur lg:hidden">
        <div>
          <p className="font-serif text-base tracking-[0.3em] text-ink">AARANYA</p>
          <p className="font-sans text-[11px] text-muted">{current?.label ?? "Atelier desk"}</p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/" aria-label="View storefront" className="text-ink">
            <Storefront size={20} weight="regular" />
          </Link>
          <SignOutButton className="flex items-center gap-1.5 font-sans text-xs text-ink disabled:opacity-40" />
        </div>
      </header>

      <nav
        aria-label="Admin sections"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-cream/15 bg-forestDark pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 py-2.5 font-sans text-[11px] transition-colors ${
                active ? "text-cream" : "text-cream/55"
              }`}
            >
              <Icon size={21} weight={active ? "fill" : "regular"} />
              {label}
            </Link>
          );
        })}
      </nav>
      <span className="sr-only">{email}</span>
    </>
  );
}
