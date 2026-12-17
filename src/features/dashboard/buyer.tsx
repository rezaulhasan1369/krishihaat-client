"use client";

import { Boxes, CircleDollarSign, ClipboardList, Scale } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DashboardHeader, ThumbCell } from "@/components/dashboard/parts";
import { Loadable } from "@/components/dashboard/Loadable";
import { StatusBadge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/States";
import { useAsync } from "@/hooks/useAsync";
import { useSession } from "@/hooks/useSession";
import { listOrderRowsForBuyer, listPaymentsForBuyer, type OrderRow } from "@/lib/data";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import { gatewayStatusMeta, orderStatusMeta, paymentStateMeta } from "@/lib/status";
import type { OrderStatus, Payment } from "@/types/domain";

const noOrders = (
  <EmptyState title="No orders yet" description="When you pre-order a harvest it will appear here with its status and payment." action={<Link href="/batches" className={buttonStyles("primary")}>Browse Harvests</Link>} />
);

const orderColumns: Column<OrderRow>[] = [
  { key: "batch", header: "Harvest", primary: true, cell: (o) => <ThumbCell image={o.batch.image} title={o.batch.title} sub={o.batch.cropName} href={`/batches/${o.batch.id}`} /> },
  { key: "farm", header: "Farm", cell: (o) => o.batch.farmName },
  { key: "qty", header: "Quantity", cell: (o) => `${o.quantityKg} kg` },
  { key: "amount", header: "Total", cell: (o) => <strong>{formatBDT(o.amount)}</strong> },
  { key: "date", header: "Harvest date", cell: (o) => formatDate(o.batch.harvestDate) },
  { key: "status", header: "Order status", cell: (o) => <StatusBadge meta={orderStatusMeta[o.status]} /> },
  { key: "pay", header: "Payment", cell: (o) => <StatusBadge meta={paymentStateMeta[o.paymentState]} /> },
];

export function BuyerOverview() {
  const { user } = useSession();
  const { state, retry } = useAsync(() => listOrderRowsForBuyer(user!.id), [user?.id]);
  return (
    <>
      <DashboardHeader title={`Welcome, ${user?.name.split(" ")[0]}`} description="A summary of your pre-orders and spending." actions={<Link href="/batches" className={buttonStyles("primary", "sm")}>Browse Harvests</Link>} />
      <Loadable state={state} retry={retry}>{(rows) => {
        const active = rows.filter((o) => ["pending", "confirmed", "dispatched"].includes(o.status)).length;
        const kg = rows.filter((o) => ["confirmed", "dispatched", "delivered"].includes(o.status)).reduce((s, o) => s + o.quantityKg, 0);
        const spent = rows.filter((o) => o.paymentState === "paid").reduce((s, o) => s + o.amount, 0);
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard label="Total Orders" value={rows.length} icon={<ClipboardList className="h-4 w-4" aria-hidden />} />
              <StatCard label="Active Orders" value={active} hint="Pending, confirmed or dispatched" icon={<Boxes className="h-4 w-4" aria-hidden />} />
              <StatCard label="Total Kg Purchased" value={`${kg} kg`} icon={<Scale className="h-4 w-4" aria-hidden />} />
              <StatCard label="Total Spent" value={formatBDT(spent)} icon={<CircleDollarSign className="h-4 w-4" aria-hidden />} accent />
            </div>
            <section aria-labelledby="recent-h">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 id="recent-h" className="text-h3">Recent orders</h2><div className="flex gap-2"><Link href="/dashboard/user/orders" className={buttonStyles("ghost", "sm")}>My Orders</Link><Link href="/dashboard/user/payments" className={buttonStyles("ghost", "sm")}>Payment History</Link></div></div>
              <DataTable caption="Recent orders" columns={orderColumns} rows={[...rows].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 4)} rowKey={(o) => o.id} empty={noOrders} />
            </section>
          </div>
        );
      }}</Loadable>
    </>
  );
}

const filters: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All" }, { value: "pending", label: "Pending" }, { value: "confirmed", label: "Confirmed" }, { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" }, { value: "cancelled", label: "Cancelled" }, { value: "failed", label: "Failed" },
];

export function BuyerOrders() {
  const { user } = useSession();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const { state, retry } = useAsync(() => listOrderRowsForBuyer(user!.id), [user?.id]);
  return (
    <>
      <DashboardHeader title="My Orders" description="Every pre-order you have placed, with its order and payment status." />
      <Loadable state={state} retry={retry} stats={false}>{(rows) => {
        const shown = rows.filter((o) => filter === "all" || o.status === filter);
        return (
          <>
            <div className="mb-4"><FilterTabs label="Filter orders by status" value={filter} options={filters} onChange={setFilter} /></div>
            <DataTable caption="My orders" columns={orderColumns} rows={shown} rowKey={(o) => o.id}
              empty={rows.length === 0 ? noOrders : <EmptyState title={`No ${filter} orders`} description="Try another status filter." action={<button onClick={() => setFilter("all")} className={buttonStyles("secondary")}>Show all orders</button>} />} />
          </>
        );
      }}</Loadable>
    </>
  );
}

const payColumns: Column<Payment>[] = [
  { key: "crop", header: "Harvest", primary: true, cell: (p) => <span><span className="block font-bold text-forest-deep">{p.batchTitle}</span><span className="text-meta font-normal text-muted">{p.cropName}</span></span> },
  { key: "amount", header: "Amount", cell: (p) => <strong>{formatBDT(p.amount)}</strong> },
  { key: "tx", header: "Transaction ID", cell: (p) => <code className="text-xs">{p.transactionId}</code> },
  { key: "method", header: "Method", cell: (p) => p.method },
  { key: "status", header: "Status", cell: (p) => <StatusBadge meta={gatewayStatusMeta[p.status]} /> },
  { key: "date", header: "Date", cell: (p) => formatDateTime(p.paidAt) },
];

export function BuyerPayments() {
  const { user } = useSession();
  const { state, retry } = useAsync(() => listPaymentsForBuyer(user!.name), [user?.name]);
  return (
    <>
      <DashboardHeader title="Payment History" description="Gateway results for your payments." />
      <Loadable state={state} retry={retry} stats={false}>{(rows) => (
        <Card className="border-0 bg-transparent p-0 shadow-none"><DataTable caption="Payment history" columns={payColumns} rows={rows} rowKey={(p) => p.id}
          empty={<EmptyState title="No payments yet" description="Payments appear here after you pre-order a harvest." action={<Link href="/batches" className={buttonStyles("primary")}>Browse Harvests</Link>} />} /></Card>
      )}</Loadable>
    </>
  );
}
