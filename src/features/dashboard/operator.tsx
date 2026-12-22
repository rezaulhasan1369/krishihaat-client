"use client";

import { useRouter } from "next/navigation";
import { Boxes, CircleDollarSign, Lock, PackagePlus, Scale, ShieldAlert, ShoppingBasket } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardHeader, ThumbCell } from "@/components/dashboard/parts";
import { FinanceNote, MONEY } from "@/components/dashboard/FinanceNote";
import { Loadable } from "@/components/dashboard/Loadable";
import { StatusBadge } from "@/components/ui/Badge";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Pager } from "@/components/ui/Pager";
import { Progress } from "@/components/ui/Progress";
import { RowMenu, type MenuItem } from "@/components/ui/RowMenu";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/States";
import { BatchForm } from "@/features/batches/BatchForm";
import { useAsync } from "@/hooks/useAsync";
import { useSession } from "@/hooks/useSession";
import { deleteBatch, listBatchOrders, listMyBatches, operatorDashboard, setBatchStatus, setOrderStatus } from "@/lib/data";
import { ApiError } from "@/lib/http";
import { batchStatusMeta, deriveBatchStatus, orderStatusMeta, paymentStateMeta } from "@/lib/status";
import { useFormat, useT, useTl } from "@/providers/PrefsProvider";
import type { Batch } from "@/types/domain";

function VerificationBanner() {
  const t = useT();
  return (
    <div role="alert" className="mb-6 flex gap-3 rounded-2xl border border-warning/30 bg-warning-soft p-4 text-warning">
      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <p className="text-sm font-semibold">{t("Your account is waiting for admin verification. You can browse your dashboard and edit your profile now; creating and managing harvest batches unlocks once an administrator verifies your group.")}</p>
    </div>
  );
}

function useBatchColumns(actions?: (b: Batch) => React.ReactNode): Column<Batch>[] {
  const t = useT();
  const f = useFormat();
  return [
    { key: "title", header: "Batch", primary: true, cell: (b) => <ThumbCell image={b.image} title={b.title} sub={b.district} href={`/dashboard/operator/my-batches/${b.id}`} /> },
    { key: "crop", header: "Crop", cell: (b) => b.cropName },
    { key: "date", header: "Harvest date", cell: (b) => f.date(b.harvestDate) },
    { key: "sold", header: "Sold / Total", cell: (b) => <span className="block min-w-28"><span className="text-meta font-semibold">{f.num(b.soldKg, 0)} / {f.kg(b.totalKg)}</span><Progress className="mt-1" value={b.soldKg} max={b.totalKg} label={t("{title} sold", { title: b.title })} /></span> },
    { key: "price", header: "Price / kg", cell: (b) => f.bdt(b.pricePerKg) },
    { key: "status", header: "Status", cell: (b) => <StatusBadge meta={batchStatusMeta[deriveBatchStatus(b)]} /> },
    ...(actions ? [{ key: "actions", header: "Actions", className: "w-16", cell: actions }] : []),
  ];
}

export function OperatorOverview() {
  const t = useT();
  const f = useFormat();
  const { user } = useSession();
  const columns = useBatchColumns();
  const { state, retry } = useAsync((s) => operatorDashboard(s), [user?.id, user?.verified]);
  const verified = !!user?.verified;
  return (
    <>
      <DashboardHeader title={user?.farmName ?? t("Operator overview")} description="Your harvest batches at a glance."
        actions={verified ? <Link href="/dashboard/operator/add-batch" className={buttonStyles("primary", "sm")}><PackagePlus className="h-4 w-4" aria-hidden />{t("Add Batch")}</Link> : <span aria-disabled="true" title={t("Available after verification")} className={buttonStyles("primary", "sm", "pointer-events-none opacity-50")}><Lock className="h-4 w-4" aria-hidden />{t("Add Batch")}</span>} />
      {!verified && <VerificationBanner />}
      <Loadable state={state} retry={retry}>{({ stats, recentBatches, recentOrders }) => (
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <StatCard label="Total Batches" value={f.num(stats.totalBatches, 0)} icon={<Boxes className="h-4 w-4" aria-hidden />} />
            <StatCard label="Open Batches" value={f.num(stats.openBatches, 0)} icon={<ShoppingBasket className="h-4 w-4" aria-hidden />} />
            <StatCard label="Total Kg Sold" value={f.kg(stats.kgSold)} icon={<Scale className="h-4 w-4" aria-hidden />} />
            <StatCard label="Pending Orders" value={f.num(stats.pendingOrders, 0)} hint="Awaiting buyer payment" icon={<ShoppingBasket className="h-4 w-4" aria-hidden />} />
            <StatCard label={MONEY.revenue} value={f.bdt(stats.revenue)} hint={stats.demoRevenue > 0 ? t("+ {amount} seeded demo records (not payments)", { amount: f.bdt(stats.demoRevenue) }) : MONEY.revenueHint} icon={<CircleDollarSign className="h-4 w-4" aria-hidden />} accent />
          </div>
          <FinanceNote />
          <section aria-labelledby="rb-h">
            <div className="mb-3 flex items-center justify-between"><h2 id="rb-h" className="text-h3">{t("Recent harvest batches")}</h2><Link href="/dashboard/operator/my-batches" className={buttonStyles("ghost", "sm")}>{t("All batches")}</Link></div>
            <DataTable caption="Recent batches" columns={columns} rows={recentBatches} rowKey={(b) => b.id}
              empty={<EmptyState title={t("No batches yet")} description={verified ? t("Create your first harvest batch to start receiving pre-orders.") : t("Once an admin verifies your account you can create your first batch.")} action={verified ? <Link href="/dashboard/operator/add-batch" className={buttonStyles("primary")}>{t("Add Batch")}</Link> : undefined} />} />
          </section>
          <section aria-labelledby="ro-h">
            <h2 id="ro-h" className="text-h3 mb-3">{t("Recent orders")}</h2>
            <DataTable caption="Recent orders" rowKey={(o) => o.id} rows={recentOrders}
              columns={[
                { key: "b", header: "Batch", primary: true, cell: (o) => <Link className="font-bold text-forest-deep hover:underline" href={`/dashboard/operator/my-batches/${o.batchId}`}>{o.batchTitle}</Link> },
                { key: "buyer", header: "Buyer", cell: (o) => o.buyerName },
                { key: "qty", header: "Quantity", cell: (o) => f.kg(o.quantityKg) },
                { key: "amt", header: "Amount", cell: (o) => <strong>{f.bdt(o.amount)}</strong> },
                { key: "st", header: "Order", cell: (o) => <StatusBadge meta={orderStatusMeta[o.status]} /> },
              ]}
              empty={<EmptyState title={t("No orders yet")} description={t("Buyer pre-orders for your batches will appear here.")} />} />
          </section>
        </div>
      )}</Loadable>
    </>
  );
}

export function AddBatchView() {
  const t = useT();
  const { user } = useSession();
  const router = useRouter();
  if (!user) return null;
  return (
    <>
      <DashboardHeader title="Add Batch" description="Plan a harvest, set the price and quantity, and open it for pre-orders." />
      {!user.verified ? (
        <>
          <VerificationBanner />
          <EmptyState icon={<Lock className="h-6 w-6" aria-hidden />} title={t("Batch creation is locked")} description={t("Only verified operators can create batches. You will be able to use this form as soon as an admin verifies your group.")} action={<Link href="/dashboard/operator" className={buttonStyles("secondary")}>{t("Back to overview")}</Link>} />
        </>
      ) : (
        <Card className="p-5 sm:p-8"><BatchForm operator={user} onDone={() => router.push("/dashboard/operator/my-batches")} /></Card>
      )}
    </>
  );
}

type Pending = { kind: "cancel" | "delete" | "edit" | "dispatch" | "deliver"; batch: Batch } | null;

export function MyBatchesView() {
  const t = useT();
  const { user } = useSession();
  const [page, setPage] = useState(1);
  const { state, retry, reload } = useAsync((s) => listMyBatches({ page, perPage: 10 }, s), [user?.id, page]);
  return (
    <>
      <DashboardHeader title="My Batches" description="Manage the status of each harvest batch." actions={user?.verified ? <Link href="/dashboard/operator/add-batch" className={buttonStyles("primary", "sm")}><PackagePlus className="h-4 w-4" aria-hidden />{t("Add Batch")}</Link> : undefined} />
      {!user?.verified && <VerificationBanner />}
      <Loadable state={state} retry={retry} stats={false}>{(res) => (
        <>
          <BatchesTable rows={res.items} verified={!!user?.verified} onChanged={reload} />
          <Pager page={res.page} pageCount={res.pageCount} total={res.total} onPage={setPage} noun="batches" />
        </>
      )}</Loadable>
    </>
  );
}

function BatchesTable({ rows, verified, onChanged }: { rows: Batch[]; verified: boolean; onChanged: () => void }) {
  const t = useT();
  const tl = useTl();
  const { user } = useSession();
  const [pending, setPending] = useState<Pending>(null);

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    try { await fn(); toast.success(ok); onChanged(); }
    catch (e) { toast.error(e instanceof ApiError ? (e.code === "OPERATOR_NOT_VERIFIED" ? t("Your account is not verified.") : tl(e.message)) : t("That action could not be completed.")); if (e instanceof ApiError && e.status === 409) onChanged(); }
  };
  const menu = (b: Batch): MenuItem[] => {
    const items: MenuItem[] = [{ label: "View Orders", href: `/dashboard/operator/my-batches/${b.id}` }];
    if (!verified) return items;
    if (b.status === "open") {
      items.push({ label: "Edit", onSelect: () => setPending({ kind: "edit", batch: b }) });
      items.push({ label: "Mark Dispatched", onSelect: () => setPending({ kind: "dispatch", batch: b }) });
      items.push({ label: "Cancel Batch", danger: true, onSelect: () => setPending({ kind: "cancel", batch: b }) });
      items.push({ label: "Delete", danger: true, disabled: b.soldKg > 0, onSelect: () => setPending({ kind: "delete", batch: b }) });
    }
    if (b.status === "dispatched") items.push({ label: "Mark Delivered", onSelect: () => setPending({ kind: "deliver", batch: b }) });
    return items;
  };
  const columns = useBatchColumns((b) => <RowMenu label={t("Actions for {title}", { title: b.title })} items={menu(b)} />);

  return (
    <>
      <DataTable caption="My batches" columns={columns} rows={rows} rowKey={(b) => b.id}
        empty={<EmptyState title={t("No batches yet")} description={verified ? t("Create your first harvest batch.") : t("Batches can be created once you are verified.")} action={verified ? <Link href="/dashboard/operator/add-batch" className={buttonStyles("primary")}>{t("Add Batch")}</Link> : undefined} />} />
      <p className="text-meta mt-3 text-muted">{t("Delete is only available for open batches with no sold kg.")}</p>

      <ConfirmDialog open={pending?.kind === "dispatch"} onClose={() => setPending(null)} title={t("Mark as dispatched?")} confirmLabel={t("Mark dispatched")}
        description={pending ? t("“{title}” will close to new orders and its confirmed orders become Dispatched.", { title: pending.batch.title }) : ""} onConfirm={() => pending && run(() => setBatchStatus(pending.batch.id, "dispatched"), t("Batch marked as dispatched."))} />
      <ConfirmDialog open={pending?.kind === "deliver"} onClose={() => setPending(null)} title={t("Mark as delivered?")} confirmLabel={t("Mark delivered")}
        description={pending ? t("Dispatched orders of “{title}” become Delivered.", { title: pending.batch.title }) : ""} onConfirm={() => pending && run(() => setBatchStatus(pending.batch.id, "delivered"), t("Batch marked as delivered."))} />
      <ConfirmDialog open={pending?.kind === "cancel"} onClose={() => setPending(null)} danger title={t("Cancel this batch?")} confirmLabel={t("Cancel batch")}
        description={pending ? t("“{title}” will be cancelled and closed to new orders.", { title: pending.batch.title }) : ""} onConfirm={() => pending && run(() => setBatchStatus(pending.batch.id, "cancelled"), t("Batch cancelled."))}>
        <p className="rounded-xl bg-amber-soft p-3 text-sm font-medium text-amber-ink">{t("Paid orders on this batch will become Refund Pending. This cannot be undone.")}</p>
      </ConfirmDialog>
      <ConfirmDialog open={pending?.kind === "delete"} onClose={() => setPending(null)} danger title={t("Delete this batch?")} confirmLabel={t("Delete batch")}
        description={pending ? t("“{title}” will be removed permanently.", { title: pending.batch.title }) : ""} onConfirm={() => pending && run(() => deleteBatch(pending.batch.id), t("Batch deleted."))} />
      <Dialog open={pending?.kind === "edit"} onClose={() => setPending(null)} className="max-w-3xl" title="Edit batch" description="The form is pre-filled with the current batch details.">
        {pending?.kind === "edit" && user && <BatchForm operator={user} initial={pending.batch} submitLabel="Save changes" onDone={() => { setPending(null); onChanged(); }} />}
      </Dialog>
    </>
  );
}

export function BatchOrdersView({ id }: { id: string }) {
  const t = useT();
  const tl = useTl();
  const f = useFormat();
  const { state, retry, reload } = useAsync((s) => listBatchOrders(id, s), [id]);
  const advance = async (orderId: string, to: "dispatched" | "delivered") => {
    try { await setOrderStatus(orderId, to); toast.success(to === "dispatched" ? t("Order marked dispatched.") : t("Order marked delivered.")); reload(); }
    catch (e) { toast.error(e instanceof ApiError ? tl(e.message) : t("Could not update the order.")); }
  };
  return (
    <Loadable state={state} retry={retry}>{({ batch, items: orders, confirmedKg }) => (
      <>
        <DashboardHeader title={batch.title} description={t("{crop} · {district} · harvest {date}", { crop: batch.cropName, district: batch.district, date: f.date(batch.harvestDate) })} actions={<Link href="/dashboard/operator/my-batches" className={buttonStyles("secondary", "sm")}>← {t("My Batches")}</Link>} />
        <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Total Orders" value={f.num(orders.length, 0)} icon={<ShoppingBasket className="h-4 w-4" aria-hidden />} />
          <StatCard label="Total Kg Sold" value={f.kg(batch.soldKg)} hint={t("{qty} on paid orders", { qty: f.kg(confirmedKg) })} icon={<Scale className="h-4 w-4" aria-hidden />} />
          <StatCard label="Kg Left" value={f.kg(Math.max(0, batch.availableKg ?? batch.totalKg - batch.soldKg))} icon={<Boxes className="h-4 w-4" aria-hidden />} />
          <StatCard label="Order value (paid)" value={f.bdt(orders.filter((o) => o.paymentState === "paid").reduce((s, o) => s + o.amount, 0))} icon={<CircleDollarSign className="h-4 w-4" aria-hidden />} accent />
        </div>
        <h2 className="text-h3 mb-3">{t("Buyers")}</h2>
        <DataTable caption="Orders for this batch" rowKey={(o) => o.id} rows={orders}
          columns={[
            { key: "buyer", header: "Buyer", primary: true, cell: (o) => o.buyerName },
            { key: "phone", header: "Phone", cell: (o) => o.buyerPhone },
            { key: "dist", header: "District", cell: (o) => o.deliveryDistrict },
            { key: "addr", header: "Address", cell: (o) => <span className="block max-w-56">{o.deliveryAddress}</span> },
            { key: "qty", header: "Quantity", cell: (o) => f.kg(o.quantityKg) },
            { key: "amt", header: "Amount", cell: (o) => <strong>{f.bdt(o.amount)}</strong> },
            { key: "st", header: "Fulfilment", cell: (o) => <StatusBadge meta={orderStatusMeta[o.status]} /> },
            { key: "pay", header: "Payment", cell: (o) => <StatusBadge meta={paymentStateMeta[o.paymentState]} /> },
            { key: "act", header: "Actions", cell: (o) => o.status === "confirmed" && o.paymentState === "paid" ? <Button size="sm" variant="secondary" onClick={() => void advance(o.id, "dispatched")}>{t("Mark dispatched")}</Button> : o.status === "dispatched" ? <Button size="sm" variant="secondary" onClick={() => void advance(o.id, "delivered")}>{t("Mark delivered")}</Button> : <span className="text-muted" aria-label={t("No actions")}>—</span> },
          ]}
          empty={<EmptyState title={t("No orders for this batch yet")} description={t("Buyer orders will appear here once people start reserving kilos.")} />} />
      </>
    )}</Loadable>
  );
}
