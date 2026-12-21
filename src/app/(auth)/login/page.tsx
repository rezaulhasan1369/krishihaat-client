import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/features/auth/AuthShell";
import { LoginForm } from "@/features/auth/LoginForm";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Log in to manage your pre-orders or your harvest batches." footer="Admin accounts are created by the platform team.">
      {/* The fallback reserves the form's height so the vertically-centred card does not jump when the form hydrates (CLS). */}
      <Suspense fallback={<div aria-hidden className="min-h-[24.25rem]" />}><LoginForm /></Suspense>
    </AuthShell>
  );
}
