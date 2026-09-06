"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function setMessageRead(
  id: string,
  isRead: boolean,
): Promise<{ ok: boolean; message?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").update({ is_read: isRead }).eq("id", id);
  if (error) return { ok: false, message: error.message };

  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  return { ok: true };
}
