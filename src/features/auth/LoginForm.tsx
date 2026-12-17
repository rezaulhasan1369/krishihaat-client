"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/Field";
import { ApiError } from "@/components/ui/States";
import { GoogleButton } from "./GoogleButton";
import { PasswordInput } from "./PasswordInput";
import { PreviewAuthNotice } from "./AuthShell";

export function LoginForm() {
  const next = useSearchParams().get("next");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "loading" | "preview" | "error">("idle");

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const err: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(String(f.get("email")).trim())) err.email = "Enter a valid email address.";
    if (!String(f.get("password"))) err.password = "Enter your password.";
    setErrors(err);
    if (Object.keys(err).length) return setState("idle");
    setState("loading");
    setTimeout(() => setState("preview"), 700); // no network call: authentication is not connected yet
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {state === "error" && <ApiError message="Invalid email or password." />}
      <TextInput label="Email" name="email" type="email" autoComplete="email" required error={errors.email} placeholder="you@example.com" />
      <PasswordInput label="Password" name="password" autoComplete="current-password" error={errors.password} />
      <Button type="submit" size="lg" className="w-full" loading={state === "loading"}>{state === "loading" ? "Signing in…" : "Login"}</Button>
      {state === "preview" && <PreviewAuthNotice />}
      <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
      <GoogleButton label="Continue with Google" />
      <p className="text-center text-sm text-muted">New to KrishiHaat? <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-bold text-forest underline-offset-4 hover:underline">Create an account</Link></p>
    </form>
  );
}
