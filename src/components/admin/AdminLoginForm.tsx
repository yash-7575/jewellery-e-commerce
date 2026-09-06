"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeSlash, Warning } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";

const FIELD =
  "w-full rounded-sm border border-black/15 bg-creamLight px-4 py-3 font-sans text-sm text-ink placeholder:text-muted/80 focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest";

export default function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get("denied")
      ? "That account is signed in but does not have atelier access."
      : null,
  );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const supabase = createClient();
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError || !data.user) {
      setError(signInError?.message ?? "Incorrect email or password.");
      setSubmitting(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle();

    if (profile?.role !== "admin") {
      await supabase.auth.signOut();
      setError("That account does not have atelier access. Ask an admin to grant it.");
      setSubmitting(false);
      return;
    }

    router.replace(nextPath);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-sm border border-forest/30 bg-creamLight p-3 font-sans text-sm text-forest"
        >
          <Warning size={18} weight="regular" className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      <label className="block">
        <span className="font-sans text-xs uppercase tracking-[0.18em] text-muted">Email</span>
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@aaranya.in"
          className={`mt-2 ${FIELD}`}
        />
      </label>

      <label className="block">
        <span className="font-sans text-xs uppercase tracking-[0.18em] text-muted">Password</span>
        <div className="relative mt-2">
          <input
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={`${FIELD} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted transition-colors hover:text-ink"
          >
            {showPassword ? <EyeSlash size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-forest px-6 py-3.5 font-sans text-sm text-cream transition-colors hover:bg-forestDark active:scale-[0.98] disabled:opacity-60"
      >
        {submitting ? "Signing in" : "Sign in"}
      </button>

      <p className="font-sans text-xs leading-relaxed text-muted">
        Forgot the password? Reset it from the{" "}
        <a
          href="/forgot-password"
          className="text-forest underline underline-offset-4 hover:opacity-70"
        >
          customer reset page
        </a>
        , then sign in here again.
      </p>
    </form>
  );
}
