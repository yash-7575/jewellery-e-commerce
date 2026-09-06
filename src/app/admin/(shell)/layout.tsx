import type { ReactNode } from "react";
import type { Metadata } from "next";
import { AdminMobileBars, AdminSidebar } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Atelier desk — AARANYA",
  robots: { index: false, follow: false },
};

export default async function AdminShellLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireAdmin();
  const email = profile.email ?? "";

  return (
    <div className="min-h-[100dvh] bg-creamLight">
      <AdminSidebar email={email} />
      <AdminMobileBars email={email} />
      <main className="px-4 pb-24 pt-5 sm:px-6 lg:ml-60 lg:px-10 lg:pb-12 lg:pt-10">
        <div className="mx-auto w-full max-w-[1100px]">{children}</div>
      </main>
    </div>
  );
}
