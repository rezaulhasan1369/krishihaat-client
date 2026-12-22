"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/Field";
import { ApiError as ErrorBanner } from "@/components/ui/States";
import { useSession } from "@/hooks/useSession";
import { signInEmail } from "@/lib/data";
import { ApiError } from "@/lib/http";
import { dashboardHome } from "@/lib/nav";
import { safeNext } from "@/lib/safe-redirect";
import { useT } from "@/providers/PrefsProvider";
import { GoogleButton } from "./GoogleButton";
import { PasswordInput } from "./PasswordInput";

export function LoginForm() {
  const t = useT();
  const sp = useSearchParams();
  const next = sp.get("next");
  const router = useRouter();
  const { user, refresh, expired } = useSession();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const googleFailed = !!sp.get("error");
  const [formError, setFormError] = useState<string | null>(googleFailed ? t("Google sign-in was not completed. Please try again or use your email and password.") : null);
  const [loading, setLoading] = useState(false);
  const announced = useRef(false);

  // A failed Google round-trip returns here with ?error=…: say so with a toast as well as the inline banner (once).
  useEffect(() => {
    if (googleFailed && !announced.current) { announced.current = true; toast.error(t("Google sign-in was not completed. Please try again or use your email and password.")); }
  }, [googleFailed, t]);

  // An already signed-in visitor is sent straight to their dashboard (or the validated destination).
  useEffect(() => { if (user) router.replace(safeNext(next, dashboardHome[user.role])); }, [user, next, router]);

  const fail = (message: string) => { setFormError(message); toast.error(message); };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim(), password = String(f.get("password"));
    const err: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) err.email = t("Enter a valid email address.");
    if (!password) err.password = t("Enter your password.");
    setErrors(err); setFormError(null);
    if (Object.keys(err).length) return;
    setLoading(true);
    try {
      await signInEmail(email, password);
      const u = await refresh();
      if (!u) throw new ApiError(0, "SESSION", "session");
      toast.success(t("Welcome back, {name}!", { name: u.name.split(" ")[0] }));
      router.replace(safeNext(next, dashboardHome[u.role]));
    } catch (ex) {
      setLoading(false);
      if (ex instanceof ApiError) {
        if (ex.code === "SESSION") fail(t("You signed in, but your session could not be established. Please try again."));
        else if (ex.code === "ACCOUNT_SUSPENDED" || /suspend/i.test(ex.message)) fail(t("This account is suspended. Please contact support."));
        else if (ex.status === 401 || ex.status === 400 || /INVALID/.test(ex.code)) fail(t("Invalid email or password."));
        else if (ex.status === 429) fail(t("Too many attempts. Please wait a minute and try again."));
        else if (ex.status === 0) fail(t("We couldn't reach the server. Check your connection and try again."));
        else fail(t("Something went wrong. Please try again."));
      } else fail(t("Something went wrong. Please try again."));
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5" aria-busy={loading}>
      {expired && !formError && <p role="status" className="rounded-xl border border-amber/30 bg-amber/10 px-4 py-3 text-sm text-ink">{t("Your session has ended. Please log in again.")}</p>}
      {formError && <ErrorBanner message={formError} />}
      <TextInput label={t("Email")} name="email" type="email" autoComplete="email" required error={errors.email} placeholder="you@example.com" />
      <PasswordInput label={t("Password")} name="password" autoComplete="current-password" error={errors.password} />
      <Button type="submit" size="lg" className="w-full" loading={loading}>{loading ? t("Signing in…") : t("Login")}</Button>
      <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted"><span className="h-px flex-1 bg-line" />{t("or")}<span className="h-px flex-1 bg-line" /></div>
      <GoogleButton label={t("Continue with Google")} next={next} />
      <p className="text-center text-sm text-muted">{t("New to KrishiHaat?")} <Link href={`/register${next ? `?next=${encodeURIComponent(safeNext(next, "/dashboard"))}` : ""}`} className="font-bold text-forest underline-offset-4 hover:underline">{t("Create an account")}</Link></p>
    </form>
  );
}
