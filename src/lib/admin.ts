import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import type { ProfileRow } from "./supabase/types";

/**
 * Guards an admin Server Component or Server Action.
 *
 * The middleware already redirects unauthenticated visitors, so reaching a
 * non-admin here means a stale session. RLS is the real boundary; this call
 * decides what the page renders.
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || (profile as ProfileRow).role !== "admin") {
    redirect("/admin/login?denied=1");
  }

  return { supabase, user, profile: profile as ProfileRow };
}
