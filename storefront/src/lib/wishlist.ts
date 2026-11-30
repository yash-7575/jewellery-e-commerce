"use client";

import { useCallback, useEffect, useState } from "react";

export const WISHLIST_STORAGE_KEY = "sanshubh_wishlist";
export const WISHLIST_CHANGE_EVENT = "sanshubh:wishlist-change";

const isBrowser = () => typeof window !== "undefined";

export function getGuestWishlist(): string[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(parsed.filter((id): id is string => typeof id === "string" && id.length > 0)),
    );
  } catch {
    return [];
  }
}

export function saveGuestWishlist(ids: string[]): void {
  if (!isBrowser()) return;
  try {
    const unique = Array.from(new Set(ids.filter((id) => typeof id === "string" && id.length > 0)));
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(unique));
    window.dispatchEvent(new Event(WISHLIST_CHANGE_EVENT));
  } catch {
    return;
  }
}

export interface UseWishlistResult {
  ids: string[];
  ready: boolean;
  isSaved: (productId: string) => boolean;
  toggle: (productId: string) => Promise<void>;
  remove: (productId: string) => Promise<void>;
}

export function useWishlist(): UseWishlistResult {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setIds(getGuestWishlist());
    sync();
    setReady(true);

    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === WISHLIST_STORAGE_KEY) {
        sync();
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener(WISHLIST_CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(WISHLIST_CHANGE_EVENT, sync);
    };
  }, []);

  const isSaved = useCallback((productId: string) => ids.includes(productId), [ids]);

  const remove = useCallback(async (productId: string) => {
    const next = getGuestWishlist().filter((id) => id !== productId);
    saveGuestWishlist(next);
    setIds(next);

    try {
      await fetch(`/api/v1/wishlist/${encodeURIComponent(productId)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
    } catch {
      // Ignore network errors; localStorage remains updated for guests.
    }
  }, []);

  const toggle = useCallback(async (productId: string) => {
    const current = getGuestWishlist();
    const exists = current.includes(productId);
    const next = exists ? current.filter((id) => id !== productId) : [...current, productId];
    saveGuestWishlist(next);
    setIds(next);

    try {
      if (exists) {
        await fetch(`/api/v1/wishlist/${encodeURIComponent(productId)}`, {
          method: "DELETE",
          credentials: "same-origin",
        });
      } else {
        await fetch("/api/v1/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ productId }),
        });
      }
    } catch {
      // Ignore network errors (and 401 responses for guests).
    }
  }, []);

  return {
    ids,
    ready,
    isSaved,
    toggle,
    remove,
  };
}
