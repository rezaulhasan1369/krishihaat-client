import type { Metadata } from "next";
import { AdminTransactions } from "@/features/dashboard/admin";

export const metadata: Metadata = { title: "Transactions" };
export default function Page() { return <AdminTransactions />; }
