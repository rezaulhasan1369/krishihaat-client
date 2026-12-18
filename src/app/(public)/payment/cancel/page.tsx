import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentOutcome } from "@/features/payments/PaymentOutcome";

export const metadata: Metadata = { title: "Payment cancelled" };
export default function PaymentCancel() { return <Suspense><PaymentOutcome pathHint="cancel" /></Suspense>; }
