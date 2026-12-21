import type { Metadata } from "next";
import { AdminUsers } from "@/features/dashboard/admin";

export const metadata: Metadata = { title: "Manage Users" };
export default function Page() { return <AdminUsers />; }
