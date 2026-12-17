import type { Metadata } from "next";
import { BuyerOrders } from "@/features/dashboard/buyer";

export const metadata: Metadata = { title: "My Orders" };
export default function Page() { return <BuyerOrders />; }
