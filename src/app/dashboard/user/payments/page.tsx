import type { Metadata } from "next";
import { BuyerPayments } from "@/features/dashboard/buyer";

export const metadata: Metadata = { title: "Payment History" };
export default function Page() { return <BuyerPayments />; }
