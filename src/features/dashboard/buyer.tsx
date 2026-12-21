"use client";

import { Boxes, CircleDollarSign, ClipboardList, Scale } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardHeader, ThumbCell } from "@/components/dashboard/parts";
import { FinanceNote, MONEY } from "@/components/dashboard/FinanceNote";
import { Loadable } from "@/components/dashboard/Loadable";
import { PaymentBadges } from "@/components/dashboard/PaymentBadges";
import { StatusBadge } from "@/components/ui/Badge";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { Pager } from "@/components/ui/Pager";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/States";
import { useAsync } from "@/hooks/useAsync";
import { useSession } from "@/hooks/useSession";
import { InvoiceButton } from "@/features/payments/InvoiceButton";
import { buyerDashboard, cancelOrder, initiatePayment, invoiceEligible, listMyOrders, listMyPayments, type OrderRow } from "@/lib/data";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import { ApiError } from "@/lib/http";
import { orderStatusMeta, paymentStateMeta } from "@/lib/status";
import type { OrderStatus, Payment } from "@/types/domain";

const noOrders = (
  <EmptyState title="No orders yet" description="When you pre-order a harvest it will appear here with its status and payment." action={<Link href="/batches" className={buttonStyles("primary")}>Browse Harvests</Link>} />
);

const baseColumns: Column<OrderRow>[] = [
  { key: "batch", header: "Harvest", primary: true, cell: (o) => o.batch ? <ThumbCell image={o.batch.image} title={o.batch.title} sub={o.batch.cropName} href={`/batches/${o.batch.id}`} /> : <span className="font-bold text-forest-deep">{o.batchTitle ?? "Removed batch"}</span> },
  { key: "farm", header: "Farm", cell: (o) => o.batch?.farmName ?? "—" },
  { key: "qty", header: "Quantity", cell: (o) => `${o.quantityKg} kg` },
  { key: "amount", header: "Total", cell: (o) => <strong>{formatBDT(o.amount)}</strong> },
  { key: "date", header: "Harvest date", cell: (o) => o.batch ? formatDate(o.batch.harvestDate) : "—" },
  { key: "status", header: "Order status", cell: (o) => <StatusBadge meta={orderStatusMeta[o.status]} /> },
  { key: "pay", header: "Payment", cell: (o) => <StatusBadge meta={paymentStateMeta[o.paymentState]} /> },
];

export function BuyerOverview() {
  const { user } = useSession();
  const { state, retry } = useAsync((s) => buyerDashboard(s), [user?.id]);
  return (
    <>
      <DashboardHeader title={`Welcome, ${user?.name.split(" ")[0]}`} description="A summary of your pre-orders and spending." actions={<Link href="/batches" className={buttonStyles("primary", "sm")}>Browse Harvests</Link>} />
      <Loadable state={state} retry={retry}>{({ stats, recentOrders }) => (
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Total Orders" value={stats.totalOrders} icon={<ClipboardList className="h-4 w-4" aria-hidden />} />
            <StatCard label="Active Orders" value={stats.activeOrders} hint="Confirmed or dispatched (pending orders are not counted)" icon={<Boxes className="h-4 w-4" aria-hidden />} />
            <StatCard label="Total Kg Purchased" value={`${stats.totalKg} kg`} icon={<Scale className="h-4 w-4" aria-hidden />} />
            <StatCard label={MONEY.spend} value={formatBDT(stats.totalSpent)} hint={stats.demoSpent > 0 ? MONEY.demo(formatBDT(stats.demoSpent)) : MONEY.spendHint} icon={<CircleDollarSign className="h-4 w-4" aria-hidden />} accent />
          </div>
          <FinanceNote />
          <section aria-labelledby="recent-h">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 id="recent-h" className="text-h3">Recent orders</h2><div className="flex gap-2"><Link href="/dashboard/user/orders" className={buttonStyles("ghost", "sm")}>My Orders</Link><Link href="/dashboard/user/payments" className={buttonStyles("ghost", "sm")}>Payment History</Link></div></div>
            <DataTable caption="Recent orders" columns={baseColumns} rows={recentOrders} rowKey={(o) => o.id} empty={noOrders} />
          </section>
        </div>
      )}</Loadable>
    </>
  );
}

const filters: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All" }, { value: "pending", label: "Pending" }, { value: "confirmed", label: "Confirmed" }, { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" }, { value: "cancelled", label: "Cancelled" }, { value: "failed", label: "Failed" },
];

export function BuyerOrders() {
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [paying, setPaying] = useState<string | null>(null);
  const [cancel, setCancel] = useState<OrderRow | null>(null);
  const { state, retry, reload } = useAsync((s) => listMyOrders({ status: filter === "all" ? undefined : filter, page, perPage: 10 }, s), [filter, page]);

  const pay = async (o: OrderRow) => {
    setPaying(o.id);
    try { const r = await initiatePayment(o.id); window.location.assign(r.gatewayUrl); }
    catch (e) { setPaying(null); toast.error(e instanceof ApiError ? e.message : "Could not start the payment."); }
  };
  const columns: Column<OrderRow>[] = [...baseColumns, { key: "act", header: "Actions", cell: (o) => {
    const payable = (o.status === "pending" || o.status === "failed") && o.paymentState === "unpaid";
    return payable ? (
      <span className="flex flex-wrap gap-2">
        <Button size="sm" loading={paying === o.id} disabled={paying !== null} onClick={() => void pay(o)}>Pay now</Button>
        <Button size="sm" variant="secondary" disabled={paying !== null} onClick={() => setCancel(o)}>Cancel</Button>
      </span>
    ) : invoiceEligible(o.paymentState) ? <InvoiceButton orderId={o.id} /> : <span className="text-muted" aria-label="No actions available">—</span>;
  } }];

  return (
    <>
      <DashboardHeader title="My Orders" description="Every pre-order you have placed, with its order and payment status." />
      <div className="mb-4"><FilterTabs label="Filter orders by status" value={filter} options={filters} onChange={(v) => { setFilter(v); setPage(1); }} /></div>
      <Loadable state={state} retry={retry} stats={false}>{(res) => (
        <>
          <DataTable caption="My orders" columns={columns} rows={res.items} rowKey={(o) => o.id}
            empty={filter === "all" ? noOrders : <EmptyState title={`No ${filter} orders`} description="Try another status filter." action={<button onClick={() => setFilter("all")} className={buttonStyles("secondary")}>Show all orders</button>} />} />
          <Pager page={res.page} pageCount={res.pageCount} total={res.total} onPage={setPage} noun="orders" />
        </>
      )}</Loadable>
      <ConfirmDialog open={!!cancel} onClose={() => setCancel(null)} danger title="Cancel this order?" confirmLabel="Cancel order"
        description={cancel ? `Your unpaid pre-order for ${cancel.batchTitle ?? "this harvest"} will be cancelled.` : ""}
        onConfirm={async () => { if (!cancel) return; try { await cancelOrder(cancel.id); toast.success("Order cancelled."); reload(); } catch (e) { toast.error(e instanceof ApiError ? e.message : "Could not cancel the order."); } }} />
    </>
  );
}

const payColumns: Column<Payment>[] = [
  { key: "crop", header: "Harvest", primary: true, cell: (p) => <span><span className="block font-bold text-forest-deep">{p.batchTitle}</span><span className="text-meta font-normal text-muted">{p.cropName}</span></span> },
  { key: "amount", header: "Amount", cell: (p) => <strong>{formatBDT(p.amount)}</strong> },
  { key: "tx", header: "Transaction ID", cell: (p) => p.synthetic ? <code className="text-xs">{p.transactionId}</code> : <Link href={`/payment/success?tran=${encodeURIComponent(p.transactionId)}`} className="text-xs font-bold text-forest underline-offset-4 hover:underline"><code>{p.transactionId}</code></Link> },
  { key: "method", header: "Method", cell: (p) => p.method || "—" },
  { key: "status", header: "Status", cell: (p) => <PaymentBadges p={p} /> },
  { key: "date", header: "Date", cell: (p) => formatDateTime(p.paidAt) },
  // Only a verified capture that was allocated to its order has an invoice; failed, cancelled, duplicate and held payments do not.
  { key: "inv", header: "Invoice", cell: (p) => p.status === "VALID" && p.allocation === "allocated" ? <InvoiceButton orderId={p.orderId} /> : <span className="text-muted" aria-label="No invoice for this payment">—</span> },
];

export function BuyerPayments() {
  const [page, setPage] = useState(1);
  const { state, retry } = useAsync((s) => listMyPayments({ page, perPage: 10 }, s), [page]);
  return (
    <>
      <DashboardHeader title="Payment History" description="Gateway results for your payments. Sandbox payments use test money; demo records are sample data." />
      <Loadable state={state} retry={retry} stats={false}>{(res) => (
        <Card className="border-0 bg-transparent p-0 shadow-none">
          <DataTable caption="Payment history" columns={payColumns} rows={res.items} rowKey={(p) => p.id}
            empty={<EmptyState title="No payments yet" description="Payments appear here after you pre-order a harvest." action={<Link href="/batches" className={buttonStyles("primary")}>Browse Harvests</Link>} />} />
          <Pager page={res.page} pageCount={res.pageCount} total={res.total} onPage={setPage} noun="payments" />
        </Card>
      )}</Loadable>
    </>
  );
}
