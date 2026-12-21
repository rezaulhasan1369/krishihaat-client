import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentOutcome } from "@/features/payments/PaymentOutcome";

export const metadata: Metadata = { title: "Payment result" };
/** Never treats the URL as proof of payment: the outcome is fetched from the verified backend record. */
export default function PaymentSuccess() { return <Suspense><PaymentOutcome pathHint="success" /></Suspense>; }
