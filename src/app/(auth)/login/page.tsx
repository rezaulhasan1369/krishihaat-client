import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/features/auth/AuthShell";
import { LoginForm } from "@/features/auth/LoginForm";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Log in to manage your pre-orders or your harvest batches." footer="Admin accounts are created by the platform team.">
      <Suspense><LoginForm /></Suspense>
    </AuthShell>
  );
}
