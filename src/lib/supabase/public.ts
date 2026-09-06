import { createClient } from "@supabase/supabase-js";

/**
 * Anonymous, cookie-less Supabase client for the public catalog.
 *
 * Works identically in Server Components and in the browser, so `lib/api.ts`
 * can be imported from either side. Server-side reads ride Next's fetch cache
 * for `REVALIDATE` seconds; the option is ignored in the browser.
 */
export const CATALOG_REVALIDATE_SECONDS = 60;

export const publicClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          next: { revalidate: CATALOG_REVALIDATE_SECONDS },
        } as RequestInit),
    },
  },
);
