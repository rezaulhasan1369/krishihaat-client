import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/features/auth/AuthShell";
import { RegisterForm } from "@/features/auth/RegisterForm";

export const metadata: Metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <AuthShell title="Create your account" subtitle="Buy seasonal harvests directly, or list your own as a farmer group." footer="By registering you agree to the KrishiHaat terms (demo).">
      <Suspense fallback={<div aria-hidden className="min-h-[62rem] lg:min-h-[57.75rem]" />}><RegisterForm /></Suspense>
    </AuthShell>
  );
}
