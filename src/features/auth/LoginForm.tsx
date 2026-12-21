"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/Field";
import { ApiError as ErrorBanner } from "@/components/ui/States";
import { useSession } from "@/hooks/useSession";
import { signInEmail } from "@/lib/data";
import { ApiError } from "@/lib/http";
import { dashboardHome } from "@/lib/nav";
import { safeNext } from "@/lib/safe-redirect";
import { GoogleButton } from "./GoogleButton";
import { PasswordInput } from "./PasswordInput";

export function LoginForm() {
  const sp = useSearchParams();
  const next = sp.get("next");
  const router = useRouter();
  const { user, refresh, expired } = useSession();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(sp.get("error") ? "Google sign-in was not completed. Please try again or use your email and password." : null);
  const [loading, setLoading] = useState(false);

  // An already signed-in visitor is sent straight to their dashboard (or the validated destination).
  useEffect(() => { if (user) router.replace(safeNext(next, dashboardHome[user.role])); }, [user, next, router]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim(), password = String(f.get("password"));
    const err: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) err.email = "Enter a valid email address.";
    if (!password) err.password = "Enter your password.";
    setErrors(err); setFormError(null);
    if (Object.keys(err).length) return;
    setLoading(true);
    try {
      await signInEmail(email, password);
      const u = await refresh();
      if (!u) throw new ApiError(0, "SESSION", "You signed in, but your session could not be established. Please try again.");
      router.replace(safeNext(next, dashboardHome[u.role]));
    } catch (ex) {
      setLoading(false);
      if (ex instanceof ApiError) {
        if (ex.code === "ACCOUNT_SUSPENDED" || /suspend/i.test(ex.message)) setFormError("This account is suspended. Please contact support.");
        else if (ex.status === 401 || ex.status === 400 || /INVALID/.test(ex.code)) setFormError("Invalid email or password.");
        else if (ex.status === 429) setFormError("Too many attempts. Please wait a minute and try again.");
        else setFormError(ex.message);
      } else setFormError("Something went wrong. Please try again.");
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5" aria-busy={loading}>
      {expired && !formError && <p role="status" className="rounded-xl border border-amber/30 bg-amber/10 px-4 py-3 text-sm text-ink">Your session has ended. Please log in again.</p>}
      {formError && <ErrorBanner message={formError} />}
      <TextInput label="Email" name="email" type="email" autoComplete="email" required error={errors.email} placeholder="you@example.com" />
      <PasswordInput label="Password" name="password" autoComplete="current-password" error={errors.password} />
      <Button type="submit" size="lg" className="w-full" loading={loading}>{loading ? "Signing in…" : "Login"}</Button>
      <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
      <GoogleButton label="Continue with Google" next={next} />
      <p className="text-center text-sm text-muted">New to KrishiHaat? <Link href={`/register${next ? `?next=${encodeURIComponent(safeNext(next, "/dashboard"))}` : ""}`} className="font-bold text-forest underline-offset-4 hover:underline">Create an account</Link></p>
    </form>
  );
}
