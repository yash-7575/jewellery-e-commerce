"use client";

import { useCallback, useEffect, useState } from "react";
import type { AuthError as SupabaseAuthError } from "@supabase/supabase-js";
import { createClient } from "./supabase/client";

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

const toAuthError = (error: SupabaseAuthError | null, fallback: string): AuthError =>
  new AuthError(error?.code ?? "auth_error", error?.message ?? fallback);

export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
export const PASSWORD_HINT =
  "At least 8 characters, with an uppercase letter, a lowercase letter, and a number.";

const siteUrl = (): string =>
  typeof window === "undefined" ? "" : window.location.origin;

/* ------------------------------------------------------------------ *
 * Sign up / sign in                                                    *
 * ------------------------------------------------------------------ */

export interface SignUpInput {
  email: string;
  password: string;
  name: string;
}

export interface SignUpResult {
  /** True when the project has email confirmation switched off. */
  userConfirmed: boolean;
  destination?: string;
}

export async function signUp({ email, password, name }: SignUpInput): Promise<SignUpResult> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name },
      emailRedirectTo: `${siteUrl()}/auth/callback?next=/account`,
    },
  });

  if (error) throw toAuthError(error, "Could not create that account.");

  return {
    userConfirmed: Boolean(data.session),
    destination: email,
  };
}

/** Optional 6-digit path, for projects whose email template sends {{ .Token }}. */
export async function confirmSignUp(email: string, code: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "signup" });
  if (error) throw toAuthError(error, "That confirmation code did not work.");
}

export async function resendConfirmationCode(email: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${siteUrl()}/auth/callback?next=/account` },
  });
  if (error) throw toAuthError(error, "Could not resend that email.");
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw toAuthError(error, "Incorrect email or password.");

  const user = data.user;
  return {
    userId: user.id,
    email: user.email ?? email,
    name: (user.user_metadata?.full_name as string | undefined) ?? undefined,
    emailVerified: Boolean(user.email_confirmed_at),
  };
}

export async function signOut(): Promise<void> {
  const supabase = createClient();
  await supabase.auth.signOut();
}

/* ------------------------------------------------------------------ *
 * Password reset                                                       *
 * ------------------------------------------------------------------ */

export async function forgotPassword(email: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl()}/reset-password`,
  });
  if (error) throw toAuthError(error, "Could not start a password reset.");
}

/**
 * Sets a new password. The recovery link signs the visitor in, so `code` is
 * only needed when the email template sends a 6-digit token instead.
 */
export async function confirmForgotPassword(
  email: string,
  code: string,
  password: string,
): Promise<void> {
  const supabase = createClient();

  if (code.trim()) {
    const { error: otpError } = await supabase.auth.verifyOtp({
      email,
      token: code.trim(),
      type: "recovery",
    });
    if (otpError) throw toAuthError(otpError, "That reset code did not work.");
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw toAuthError(error, "Could not set that password.");
}

/* ------------------------------------------------------------------ *
 * Session helpers                                                      *
 * ------------------------------------------------------------------ */

export async function getAccessToken(): Promise<string | null> {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

/**
 * The session lives in a cookie, so same-origin requests to /api are already
 * authenticated. Kept as a named helper so call sites read the same as before.
 */
export async function fetchWithAuth(url: string, init?: RequestInit): Promise<Response> {
  return fetch(url, { ...init, credentials: "same-origin", cache: "no-store" });
}

export async function getJsonAuth<T>(path: string): Promise<T> {
  const response = await fetchWithAuth(`/api${path}`);
  if (!response.ok) {
    throw new Error(`AARANYA API ${path} responded ${response.status}`);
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

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUser(
        data.user
          ? {
              userId: data.user.id,
              email: data.user.email ?? "",
              name: (data.user.user_metadata?.full_name as string | undefined) ?? undefined,
              emailVerified: Boolean(data.user.email_confirmed_at),
            }
          : null,
      );
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(
        session?.user
          ? {
              userId: session.user.id,
              email: session.user.email ?? "",
              name: (session.user.user_metadata?.full_name as string | undefined) ?? undefined,
              emailVerified: Boolean(session.user.email_confirmed_at),
            }
          : null,
      );
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const doSignOut = useCallback(async () => {
    await signOut();
    setUser(null);
    if (typeof window !== "undefined") window.location.href = "/";
  }, []);

  return { user, loading, signOut: doSignOut };
}
