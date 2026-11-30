import Medusa from "@medusajs/js-sdk";

export const MEDUSA_BACKEND_URL =
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000";

export const MEDUSA_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || "";

export const AUTH_COOKIE_NAME = "sanshubh_medusa_token";

export const medusa = new Medusa({
  baseUrl: MEDUSA_BACKEND_URL,
  publishableKey: MEDUSA_PUBLISHABLE_KEY || undefined,
  debug: process.env.NODE_ENV === "development",
});

/**
 * Low-level authenticated fetch against Medusa Store API from Next.js route handlers
 * or Server Components. Passes the publishable API key and optional customer JWT.
 */
export async function medusaFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null; revalidate?: number } = {},
): Promise<T> {
  const { token, revalidate, headers: customHeaders, ...rest } = options;

  const headers = new Headers(customHeaders);
  if (!headers.has("Content-Type") && rest.body) {
    headers.set("Content-Type", "application/json");
  }
  if (MEDUSA_PUBLISHABLE_KEY) {
    headers.set("x-publishable-api-key", MEDUSA_PUBLISHABLE_KEY);
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const fetchInit: RequestInit = {
    ...rest,
    headers,
  };
  if (typeof revalidate === "number") {
    fetchInit.next = { revalidate };
  } else if (!fetchInit.cache) {
    fetchInit.cache = "no-store";
  }

  const response = await fetch(`${MEDUSA_BACKEND_URL}${path}`, fetchInit);
  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    const message =
      detail?.message ??
      detail?.error?.message ??
      `Medusa request ${path} failed with status ${response.status}`;
    const err = new Error(message) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  if (response.status === 204) return {} as T;
  return (await response.json()) as T;
}
