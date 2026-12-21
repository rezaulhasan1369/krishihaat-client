import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentOutcome } from "@/features/payments/PaymentOutcome";

export const metadata: Metadata = { title: "Payment failed" };
export default function PaymentFail() { return <Suspense><PaymentOutcome pathHint="fail" /></Suspense>; }
