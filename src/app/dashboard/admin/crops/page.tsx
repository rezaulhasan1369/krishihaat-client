import type { Metadata } from "next";
import { AdminCrops } from "@/features/dashboard/admin";

export const metadata: Metadata = { title: "Manage Crops" };
export default function Page() { return <AdminCrops />; }
