import type { Metadata } from "next";
import { AddBatchView } from "@/features/dashboard/operator";

export const metadata: Metadata = { title: "Add Batch" };
export default function Page() { return <AddBatchView />; }
