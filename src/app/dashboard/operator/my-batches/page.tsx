import type { Metadata } from "next";
import { MyBatchesView } from "@/features/dashboard/operator";

export const metadata: Metadata = { title: "My Batches" };
export default function Page() { return <MyBatchesView />; }
