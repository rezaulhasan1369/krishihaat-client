import type { Metadata } from "next";
import { BatchOrdersView } from "@/features/dashboard/operator";

export const metadata: Metadata = { title: "Batch Orders" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <BatchOrdersView id={(await params).id} />; }
