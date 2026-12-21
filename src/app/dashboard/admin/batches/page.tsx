import type { Metadata } from "next";
import { AdminBatches } from "@/features/dashboard/admin";

export const metadata: Metadata = { title: "All Batches" };
export default function Page() { return <AdminBatches />; }
