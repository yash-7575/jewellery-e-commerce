import { requireAdmin } from "@/lib/admin";
import MessageList from "@/components/admin/MessageList";
import { setMessageRead } from "./actions";
import type { ContactMessageRow } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const { supabase } = await requireAdmin();

  const { data } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">Messages</h1>
        <p className="mt-2 font-sans text-sm text-muted">
          Everything sent through the contact form on the storefront.
        </p>
      </header>

      <MessageList
        messages={(data ?? []) as ContactMessageRow[]}
        onToggleRead={setMessageRead}
      />
    </div>
  );
}
