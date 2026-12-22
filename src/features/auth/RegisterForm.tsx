"use client";

import { Check, Sprout, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { SelectInput, TextInput } from "@/components/ui/Field";
import { ApiError as ErrorBanner } from "@/components/ui/States";
import { useSession } from "@/hooks/useSession";
import { signUpEmail } from "@/lib/data";
import { ApiError } from "@/lib/http";
import { dashboardHome } from "@/lib/nav";
import { safeNext } from "@/lib/safe-redirect";
import { DISTRICTS } from "@/lib/districts";
import { cn } from "@/lib/cn";
import { useT } from "@/providers/PrefsProvider";
import { GoogleButton } from "./GoogleButton";
import { PasswordInput } from "./PasswordInput";

const rules = [
  { id: "len", label: "At least 6 characters", test: (p: string) => p.length >= 6 },
  { id: "up", label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { id: "low", label: "One lowercase letter", test: (p: string) => /[a-z]/.test(p) },
] as const;

export function RegisterForm() {
  const t = useT();
  const sp = useSearchParams();
  const next = sp.get("next");
  const [type, setType] = useState<"user" | "operator">(sp.get("type") === "operator" ? "operator" : "user");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const router = useRouter();
  const { refresh } = useSession();

  const fail = (message: string) => { setFormError(message); toast.error(message); };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const err: Record<string, string> = {};
    if (v("name").length < 2) err.name = t("Enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(v("email"))) err.email = t("Enter a valid email address.");
    if (!rules.every((r) => r.test(password))) err.password = t("Password must meet all the rules below.");
    if (!/^01[3-9][\d-]{8,10}$/.test(v("phone").replace(/\s/g, ""))) err.phone = t("Enter a valid Bangladeshi mobile number, e.g. 01700-000000.");
    if (!v("district")) err.district = t("Select your district.");
    if (type === "operator" && v("farmName").length < 2) err.farmName = t("Farm / group name is required for operators.");
    setErrors(err); setFormError(null);
    if (Object.keys(err).length) { toast.error(t("Please fix the highlighted fields and try again.")); return; }
    setLoading(true);
    try {
      await signUpEmail({ name: v("name"), email: v("email"), password, phone: v("phone").replace(/\s/g, ""), district: v("district"), accountType: type, ...(type === "operator" ? { farmName: v("farmName") } : {}) });
      const u = await refresh();
      if (!u) throw new ApiError(0, "SESSION", "session");
      toast.success(type === "operator" ? t("Account created. An admin must verify your group before you can list batches.") : t("Account created. Welcome to KrishiHaat!"));
      router.replace(safeNext(next, dashboardHome[u.role]));
    } catch (ex) {
      setLoading(false);
      if (ex instanceof ApiError) {
        if (ex.code === "SESSION") fail(t("Your account was created, but you could not be signed in automatically. Please log in."));
        else if (/exist|already|USER_ALREADY/i.test(ex.code + ex.message)) { setErrors({ email: t("An account with this email already exists. Try logging in.") }); toast.error(t("An account with this email already exists. Try logging in.")); }
        else if (ex.status === 429) fail(t("Too many attempts. Please wait a minute and try again."));
        else if (ex.status === 0) fail(t("We couldn't reach the server. Check your connection and try again."));
        else if (ex.status >= 500) fail(t("Something went wrong. Please try again."));
        else fail(t("We couldn't create your account. Please check your details and try again."));
      } else fail(t("Something went wrong. Please try again."));
    }
  };

  const option = (value: "user" | "operator", Icon: typeof UserRound, title: string, text: string) => (
    <label className={cn("relative flex cursor-pointer flex-col gap-1 rounded-xl border p-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-amber", type === value ? "border-forest bg-sage-soft" : "border-line bg-surface hover:bg-canvas")}>
      <input type="radio" name="type" value={value} checked={type === value} onChange={() => setType(value)} className="sr-only" />
      <span className="flex items-center gap-2 font-bold text-forest-deep"><Icon className="h-4 w-4" aria-hidden />{title}{type === value && <Check className="ml-auto h-4 w-4 text-forest" aria-hidden />}</span>
      <span className="text-meta text-muted">{text}</span>
    </label>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-5" aria-busy={loading}>
      {formError && <ErrorBanner message={formError} />}
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t("Account type")}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {option("user", UserRound, t("User — Buyer"), t("Pre-order harvests by the kilo."))}
          {option("operator", Sprout, t("Operator — Farmer group"), t("List harvests once verified."))}
        </div>
        <p className="text-meta mt-2 text-muted">{t("Admin accounts cannot be registered here.")}</p>
      </fieldset>
      <TextInput label={t("Full name")} name="name" autoComplete="name" required error={errors.name} />
      <TextInput label={t("Email")} name="email" type="email" autoComplete="email" required error={errors.email} />
      <PasswordInput label={t("Password")} name="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
      <ul className="-mt-2 grid gap-1 text-meta" aria-label={t("Password rules")}>
        {rules.map((r) => { const ok = r.test(password); return <li key={r.id} className={cn("flex items-center gap-2", ok ? "text-success" : "text-muted")}><Check className={cn("h-3.5 w-3.5", !ok && "opacity-30")} aria-hidden />{t(r.label)}<span className="sr-only"> – {ok ? t("met") : t("not met")}</span></li>; })}
      </ul>
      <TextInput label={t("Phone")} name="phone" type="tel" inputMode="tel" autoComplete="tel" required error={errors.phone} placeholder="01700-000000" />
      <SelectInput label={t("District")} name="district" required error={errors.district} defaultValue="">
        <option value="" disabled>{t("Select your district")}</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}
      </SelectInput>
      {type === "operator" && <TextInput label={t("Farm / Group Name")} name="farmName" required error={errors.farmName} hint={t("Shown on your harvest batches. An admin must verify your group before you can list batches.")} />}
      <Button type="submit" size="lg" className="w-full" loading={loading}>{loading ? t("Creating account…") : t("Create account")}</Button>
      <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted"><span className="h-px flex-1 bg-line" />{t("or")}<span className="h-px flex-1 bg-line" /></div>
      <GoogleButton label={t("Sign up with Google")} next={next} />
      <p className="text-center text-sm text-muted">{t("Already registered?")} <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-bold text-forest underline-offset-4 hover:underline">{t("Login")}</Link></p>
    </form>
  );
}
