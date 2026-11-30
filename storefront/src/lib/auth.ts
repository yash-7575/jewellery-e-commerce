"use client";

import { useCallback, useEffect, useState } from "react";

export interface AuthUser {
  userId: string;
  email: string;
  name?: string;
  emailVerified?: boolean;
}

export class AuthError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "AuthError";
    this.code = code;
  }
}

export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
export const PASSWORD_HINT =
  "At least 8 characters, with an uppercase letter, a lowercase letter, and a number.";

const AUTH_EVENT = "sanshubh:auth-change";

const notifyAuthChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
};

async function authPost<T>(path: string, body: unknown, fallbackError: string): Promise<T> {
  const response = await fetch(`/api/v1/auth${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "same-origin",
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new AuthError(
      payload?.error?.code ?? "auth_error",
      payload?.error?.message ?? fallbackError,
    );
  }
  return payload as T;
}

/* ------------------------------------------------------------------ *
 * Sign up / sign in                                                    *
 * ------------------------------------------------------------------ */

export interface SignUpInput {
  email: string;
  password: string;
  name: string;
}

export interface SignUpResult {
  userConfirmed: boolean;
  destination?: string;
}

export async function signUp({ email, password, name }: SignUpInput): Promise<SignUpResult> {
  await authPost(
    "/register",
    { email, password, name },
    "Could not create that account.",
  );
  notifyAuthChange();
  return { userConfirmed: true, destination: email };
}

export async function confirmSignUp(_email: string, _code: string): Promise<void> {
  // Medusa emailpass accounts are confirmed immediately upon registration.
}

export async function resendConfirmationCode(_email: string): Promise<void> {
  // No-op for Medusa emailpass auth.
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const data = await authPost<{ user: AuthUser }>(
    "/login",
    { email, password },
    "Incorrect email or password.",
  );
  notifyAuthChange();
  return data.user;
}

export async function signOut(): Promise<void> {
  await fetch("/api/v1/auth/logout", {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
  }).catch(() => {});
  notifyAuthChange();
}

/* ------------------------------------------------------------------ *
 * Password reset                                                       *
 * ------------------------------------------------------------------ */

export async function forgotPassword(email: string): Promise<void> {
  await authPost(
    "/reset-password",
    { action: "request", email },
    "Could not start a password reset.",
  );
}

export async function confirmForgotPassword(
  email: string,
  code: string,
  password: string,
): Promise<void> {
  await authPost(
    "/reset-password",
    { action: "confirm", email, token: code, password },
    "Could not set that password.",
  );
}

/* ------------------------------------------------------------------ *
 * Session helpers                                                      *
 * ------------------------------------------------------------------ */

export async function getAccessToken(): Promise<string | null> {
  // Session JWT lives in an httpOnly cookie; return presence indicator if signed in.
  const res = await fetch("/api/v1/auth/me", { credentials: "same-origin", cache: "no-store" });
  if (!res.ok) return null;
  const data = (await res.json().catch(() => null)) as { user?: AuthUser | null } | null;
  return data?.user ? "cookie-session" : null;
}

export async function fetchWithAuth(url: string, init?: RequestInit): Promise<Response> {
  return fetch(url, { ...init, credentials: "same-origin", cache: "no-store" });
}

export async function getJsonAuth<T>(path: string): Promise<T> {
  const response = await fetchWithAuth(`/api${path}`);
  if (!response.ok) {
    throw new Error(`SanShubh Alankar API ${path} responded ${response.status}`);
  }
  return (await response.json()) as T;
}

/* ------------------------------------------------------------------ *
 * useAuth                                                              *
 * ------------------------------------------------------------------ */

export interface UseAuthResult {
  user: AuthUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

export function useAuth(): UseAuthResult {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/auth/me", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) {
        setUser(null);
      } else {
        const data = (await res.json()) as { user: AuthUser | null };
        setUser(data.user ?? null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUser();
    const handler = () => {
      void loadUser();
    };
    window.addEventListener(AUTH_EVENT, handler);
    return () => window.removeEventListener(AUTH_EVENT, handler);
  }, [loadUser]);

  const doSignOut = useCallback(async () => {
    await signOut();
    setUser(null);
    if (typeof window !== "undefined") window.location.href = "/";
  }, []);

  return { user, loading, signOut: doSignOut };
}
