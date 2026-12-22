"use client";

import { Boxes, CircleDollarSign, ClipboardList, Pencil, Scale, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardHeader, ThumbCell } from "@/components/dashboard/parts";
import { FinanceNote, MONEY } from "@/components/dashboard/FinanceNote";
import { Loadable } from "@/components/dashboard/Loadable";
import { PaymentBadges } from "@/components/dashboard/PaymentBadges";
import { Stars } from "@/components/shared/Stars";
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
import { ReviewDialog } from "@/features/reviews/ReviewDialog";
import { buyerDashboard, cancelOrder, initiatePayment, invoiceEligible, listMyOrders, listMyPayments, removeReview, type OrderRow } from "@/lib/data";
import { ApiError } from "@/lib/http";
import { orderStatusMeta, paymentStateMeta } from "@/lib/status";
import { useFormat, useT, useTl } from "@/providers/PrefsProvider";
import type { OrderStatus, Payment } from "@/types/domain";

function useNoOrders() {
  const t = useT();
  return <EmptyState title={t("No orders yet")} description={t("When you pre-order a harvest it will appear here with its status and payment.")} action={<Link href="/batches" className={buttonStyles("primary")}>{t("Browse Harvests")}</Link>} />;
}

/** Columns are built inside a hook so every date, number and amount follows the selected language. */
function useBaseColumns(): Column<OrderRow>[] {
  const t = useT();
  const f = useFormat();
  return useMemo<Column<OrderRow>[]>(() => [
    { key: "batch", header: "Harvest", primary: true, cell: (o) => o.batch ? <ThumbCell image={o.batch.image} title={o.batch.title} sub={o.batch.cropName} href={`/batches/${o.batch.id}`} /> : <span className="font-bold text-forest-deep">{o.batchTitle ?? t("Removed batch")}</span> },
    { key: "farm", header: "Farm", cell: (o) => o.batch?.farmName ?? "—" },
    { key: "qty", header: "Quantity", cell: (o) => f.kg(o.quantityKg) },
    { key: "amount", header: "Total", cell: (o) => <strong>{f.bdt(o.amount)}</strong> },
    { key: "date", header: "Harvest date", cell: (o) => o.batch ? f.date(o.batch.harvestDate) : "—" },
    { key: "status", header: "Order status", cell: (o) => <StatusBadge meta={orderStatusMeta[o.status]} /> },
    { key: "pay", header: "Payment", cell: (o) => <StatusBadge meta={paymentStateMeta[o.paymentState]} /> },
  ], [t, f]);
}

export function BuyerOverview() {
  const t = useT();
  const f = useFormat();
  const noOrders = useNoOrders();
  const columns = useBaseColumns();
  const { user } = useSession();
  const { state, retry } = useAsync((s) => buyerDashboard(s), [user?.id]);
  return (
    <>
      <DashboardHeader title={t("Welcome, {name}", { name: user?.name.split(" ")[0] ?? "" })} description={t("A summary of your pre-orders and spending.")} actions={<Link href="/batches" className={buttonStyles("primary", "sm")}>{t("Browse Harvests")}</Link>} />
      <Loadable state={state} retry={retry}>{({ stats, recentOrders }) => (
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Total Orders" value={f.num(stats.totalOrders, 0)} icon={<ClipboardList className="h-4 w-4" aria-hidden />} />
            <StatCard label="Active Orders" value={f.num(stats.activeOrders, 0)} hint="Confirmed or dispatched (pending orders are not counted)" icon={<Boxes className="h-4 w-4" aria-hidden />} />
            <StatCard label="Total Kg Purchased" value={f.kg(stats.totalKg)} icon={<Scale className="h-4 w-4" aria-hidden />} />
            <StatCard label={MONEY.spend} value={f.bdt(stats.totalSpent)} hint={stats.demoSpent > 0 ? t("+ {amount} seeded demo records (not payments)", { amount: f.bdt(stats.demoSpent) }) : MONEY.spendHint} icon={<CircleDollarSign className="h-4 w-4" aria-hidden />} accent />
          </div>
          <FinanceNote />
          <section aria-labelledby="recent-h">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 id="recent-h" className="text-h3">{t("Recent orders")}</h2><div className="flex gap-2"><Link href="/dashboard/user/orders" className={buttonStyles("ghost", "sm")}>{t("My Orders")}</Link><Link href="/dashboard/user/payments" className={buttonStyles("ghost", "sm")}>{t("Payment History")}</Link></div></div>
            <DataTable caption="Recent orders" columns={columns} rows={recentOrders} rowKey={(o) => o.id} empty={noOrders} />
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
  const t = useT();
  const tl = useTl();
  const noOrders = useNoOrders();
  const base = useBaseColumns();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [paying, setPaying] = useState<string | null>(null);
  const [cancel, setCancel] = useState<OrderRow | null>(null);
  const [review, setReview] = useState<OrderRow | null>(null);
  const [unreview, setUnreview] = useState<OrderRow | null>(null);
  const { state, retry, reload } = useAsync((s) => listMyOrders({ status: filter === "all" ? undefined : filter, page, perPage: 10 }, s), [filter, page]);

  const pay = async (o: OrderRow) => {
    setPaying(o.id);
    try { const r = await initiatePayment(o.id); window.location.assign(r.gatewayUrl); }
    catch (e) { setPaying(null); toast.error(e instanceof ApiError ? tl(e.message) : t("Could not start the payment.")); }
  };
  const columns: Column<OrderRow>[] = [...base,
    { key: "rev", header: "Your review", cell: (o) => o.review ? (
      <span className="flex flex-col items-end gap-1.5 md:items-start"><Stars value={o.review.rating} size="sm" />
        <span className="flex gap-1.5">
          <Button size="sm" variant="ghost" icon={<Pencil className="h-3.5 w-3.5" aria-hidden />} onClick={() => setReview(o)} aria-label={t("Edit your review of {title}", { title: o.batchTitle ?? o.batch?.title ?? "" })}>{t("Edit")}</Button>
          <Button size="sm" variant="ghost" icon={<Trash2 className="h-3.5 w-3.5" aria-hidden />} onClick={() => setUnreview(o)} aria-label={t("Delete your review of {title}", { title: o.batchTitle ?? o.batch?.title ?? "" })}>{t("Delete")}</Button>
        </span></span>
    ) : o.canReview ? <Button size="sm" variant="secondary" icon={<Star className="h-3.5 w-3.5" aria-hidden />} onClick={() => setReview(o)} aria-label={t("Rate & review: {title}", { title: o.batchTitle ?? o.batch?.title ?? "" })}>{t("Rate & review")}</Button> : <span className="text-muted" aria-label={t("Reviews open after delivery and payment")}>—</span> },
    { key: "act", header: "Actions", cell: (o) => {
      const payable = (o.status === "pending" || o.status === "failed") && o.paymentState === "unpaid";
      return payable ? (
        <span className="flex flex-wrap gap-2">
          <Button size="sm" loading={paying === o.id} disabled={paying !== null} onClick={() => void pay(o)}>{t("Pay now")}</Button>
          <Button size="sm" variant="secondary" disabled={paying !== null} onClick={() => setCancel(o)}>{t("Cancel")}</Button>
        </span>
      ) : invoiceEligible(o.paymentState) ? <InvoiceButton orderId={o.id} /> : <span className="text-muted" aria-label={t("No actions available")}>—</span>;
    } }];

  return (
    <>
      <DashboardHeader title="My Orders" description="Every pre-order you have placed, with its order and payment status." />
      <div className="mb-4"><FilterTabs label="Filter orders by status" value={filter} options={filters} onChange={(v) => { setFilter(v); setPage(1); }} /></div>
      <Loadable state={state} retry={retry} stats={false}>{(res) => (
        <>
          <DataTable caption="My orders" columns={columns} rows={res.items} rowKey={(o) => o.id}
            empty={filter === "all" ? noOrders : <EmptyState title={t("No {status} orders", { status: tl(filters.find((x) => x.value === filter)!.label).toLowerCase() })} description={t("Try another status filter.")} action={<button onClick={() => setFilter("all")} className={buttonStyles("secondary")}>{t("Show all orders")}</button>} />} />
          <Pager page={res.page} pageCount={res.pageCount} total={res.total} onPage={setPage} noun="orders" />
        </>
      )}</Loadable>
      <ConfirmDialog open={!!cancel} onClose={() => setCancel(null)} danger title={t("Cancel this order?")} confirmLabel={t("Cancel order")}
        description={cancel ? t("Your unpaid pre-order for {title} will be cancelled.", { title: cancel.batchTitle ?? t("this harvest") }) : ""}
        onConfirm={async () => { if (!cancel) return; try { await cancelOrder(cancel.id); toast.success(t("Order cancelled.")); reload(); } catch (e) { toast.error(e instanceof ApiError ? tl(e.message) : t("Could not cancel the order.")); } }} />
      {review && <ReviewDialog key={review.id + (review.review?.updatedAt ?? "")} open onClose={() => setReview(null)} orderId={review.id} batchTitle={review.batchTitle ?? review.batch?.title ?? ""} existing={review.review} onSaved={reload} />}
      <ConfirmDialog open={!!unreview} onClose={() => setUnreview(null)} danger title={t("Delete your review?")} confirmLabel={t("Delete review")} description={t("Your rating and comment will be removed from the harvest page. You can write a new review afterwards.")}
        onConfirm={async () => { if (!unreview) return; try { await removeReview(unreview.id); toast.success(t("Your review was deleted.")); reload(); } catch (e) { toast.error(e instanceof ApiError ? tl(e.message) : t("Could not delete the review.")); } }} />
    </>
  );
}

export function BuyerPayments() {
  const t = useT();
  const f = useFormat();
  const [page, setPage] = useState(1);
  const { state, retry } = useAsync((s) => listMyPayments({ page, perPage: 10 }, s), [page]);
  const payColumns = useMemo<Column<Payment>[]>(() => [
    { key: "crop", header: "Harvest", primary: true, cell: (p) => <span><span className="block font-bold text-forest-deep">{p.batchTitle}</span><span className="text-meta font-normal text-muted">{p.cropName}</span></span> },
    { key: "amount", header: "Amount", cell: (p) => <strong>{f.bdt(p.amount)}</strong> },
    { key: "tx", header: "Transaction ID", cell: (p) => p.synthetic ? <code className="text-xs">{p.transactionId}</code> : <Link href={`/payment/success?tran=${encodeURIComponent(p.transactionId)}`} className="text-xs font-bold text-forest underline-offset-4 hover:underline"><code>{p.transactionId}</code></Link> },
    { key: "method", header: "Method", cell: (p) => p.method || "—" },
    { key: "status", header: "Status", cell: (p) => <PaymentBadges p={p} /> },
    { key: "date", header: "Date", cell: (p) => f.dateTime(p.paidAt) },
    // Only a verified capture that was allocated to its order has an invoice; failed, cancelled, duplicate and held payments do not.
    { key: "inv", header: "Invoice", cell: (p) => p.status === "VALID" && p.allocation === "allocated" ? <InvoiceButton orderId={p.orderId} /> : <span className="text-muted" aria-label={t("No invoice for this payment")}>—</span> },
  ], [t, f]);
  return (
    <>
      <DashboardHeader title="Payment History" description="Gateway results for your payments. Sandbox payments use test money; demo records are sample data." />
      <Loadable state={state} retry={retry} stats={false}>{(res) => (
        <Card className="border-0 bg-transparent p-0 shadow-none">
          <DataTable caption="Payment history" columns={payColumns} rows={res.items} rowKey={(p) => p.id}
            empty={<EmptyState title={t("No payments yet")} description={t("Payments appear here after you pre-order a harvest.")} action={<Link href="/batches" className={buttonStyles("primary")}>{t("Browse Harvests")}</Link>} />} />
          <Pager page={res.page} pageCount={res.pageCount} total={res.total} onPage={setPage} noun="payments" />
        </Card>
      )}</Loadable>
    </>
  );
}
