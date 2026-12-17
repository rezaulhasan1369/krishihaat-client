"use client";

import { Boxes, CircleDollarSign, Lock, PackagePlus, Scale, ShieldAlert, ShoppingBasket } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardHeader, PreviewNote, ThumbCell } from "@/components/dashboard/parts";
import { Loadable } from "@/components/dashboard/Loadable";
import { StatusBadge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Progress } from "@/components/ui/Progress";
import { RowMenu, type MenuItem } from "@/components/ui/RowMenu";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/States";
import { BatchForm } from "@/features/batches/BatchForm";
import { useAsync } from "@/hooks/useAsync";
import { useSession } from "@/hooks/useSession";
import { getBatch, listBatchesForOperator, listOrderRowsForBatch } from "@/lib/data";
import { formatBDT, formatDate } from "@/lib/format";
import { batchStatusMeta, deriveBatchStatus, orderStatusMeta, paymentStateMeta } from "@/lib/status";
import type { Batch } from "@/types/domain";

function VerificationBanner() {
  return (
    <div role="alert" className="mb-6 flex gap-3 rounded-2xl border border-warning/30 bg-warning-soft p-4 text-warning">
      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <p className="text-sm font-semibold">Your account is waiting for admin verification. You can create batches after you are verified.</p>
    </div>
  );
}

const batchColumns = (actions?: (b: Batch) => React.ReactNode): Column<Batch>[] => [
  { key: "title", header: "Batch", primary: true, cell: (b) => <ThumbCell image={b.image} title={b.title} sub={b.district} href={`/dashboard/operator/my-batches/${b.id}`} /> },
  { key: "crop", header: "Crop", cell: (b) => b.cropName },
  { key: "date", header: "Harvest date", cell: (b) => formatDate(b.harvestDate) },
  { key: "sold", header: "Sold / Total", cell: (b) => <span className="block min-w-28"><span className="text-meta font-semibold">{b.soldKg} / {b.totalKg} kg</span><Progress className="mt-1" value={b.soldKg} max={b.totalKg} label={`${b.title} sold`} /></span> },
  { key: "price", header: "Price / kg", cell: (b) => formatBDT(b.pricePerKg) },
  { key: "status", header: "Status", cell: (b) => <StatusBadge meta={batchStatusMeta[deriveBatchStatus(b)]} /> },
  ...(actions ? [{ key: "actions", header: "Actions", className: "w-16", cell: actions }] : []),
];

export function OperatorOverview() {
  const { user } = useSession();
  const { state, retry } = useAsync(() => listBatchesForOperator(user!.id), [user?.id]);
  const verified = !!user?.verified;
  return (
    <>
      <DashboardHeader title={user?.farmName ?? "Operator overview"} description="Your harvest batches at a glance."
        actions={verified ? <Link href="/dashboard/operator/add-batch" className={buttonStyles("primary", "sm")}><PackagePlus className="h-4 w-4" aria-hidden />Add Batch</Link> : <span aria-disabled="true" title="Available after verification" className={buttonStyles("primary", "sm", "pointer-events-none opacity-50")}><Lock className="h-4 w-4" aria-hidden />Add Batch</span>} />
      {!verified && <VerificationBanner />}
      <Loadable state={state} retry={retry}>{(rows) => {
        const sold = rows.reduce((s, b) => s + b.soldKg, 0);
        const revenue = rows.filter((b) => b.status !== "cancelled").reduce((s, b) => s + b.soldKg * b.pricePerKg, 0);
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard label="Total Batches" value={rows.length} icon={<Boxes className="h-4 w-4" aria-hidden />} />
              <StatCard label="Open Batches" value={rows.filter((b) => b.status === "open").length} icon={<ShoppingBasket className="h-4 w-4" aria-hidden />} />
              <StatCard label="Total Kg Sold" value={`${sold} kg`} icon={<Scale className="h-4 w-4" aria-hidden />} />
              <StatCard label="Total Revenue" value={formatBDT(revenue)} icon={<CircleDollarSign className="h-4 w-4" aria-hidden />} accent />
            </div>
            <section aria-labelledby="rb-h">
              <div className="mb-3 flex items-center justify-between"><h2 id="rb-h" className="text-h3">Recent harvest batches</h2><Link href="/dashboard/operator/my-batches" className={buttonStyles("ghost", "sm")}>All batches</Link></div>
              <DataTable caption="Recent batches" columns={batchColumns()} rows={rows.slice(0, 4)} rowKey={(b) => b.id}
                empty={<EmptyState title="No batches yet" description={verified ? "Create your first harvest batch to start receiving pre-orders." : "Once an admin verifies your account you can create your first batch."} action={verified ? <Link href="/dashboard/operator/add-batch" className={buttonStyles("primary")}>Add Batch</Link> : undefined} />} />
            </section>
          </div>
        );
      }}</Loadable>
    </>
  );
}

export function AddBatchView() {
  const { user } = useSession();
  if (!user) return null;
  return (
    <>
      <DashboardHeader title="Add Batch" description="Plan a harvest, set the price and quantity, and open it for pre-orders." />
      {!user.verified ? (
        <>
          <VerificationBanner />
          <EmptyState icon={<Lock className="h-6 w-6" aria-hidden />} title="Batch creation is locked" description="Only verified operators can create batches. You will be able to use this form as soon as an admin verifies your group." action={<Link href="/dashboard/operator" className={buttonStyles("secondary")}>Back to overview</Link>} />
        </>
      ) : (
        <Card className="p-5 sm:p-8"><BatchForm operator={user} /></Card>
      )}
      <PreviewNote>UI preview: this form validates input but does not save a batch. Image upload and the batch API are connected during backend integration.</PreviewNote>
    </>
  );
}

type Pending = { kind: "cancel" | "delete" | "edit"; batch: Batch } | null;

export function MyBatchesView() {
  const { user } = useSession();
  const { state, retry } = useAsync(() => listBatchesForOperator(user!.id), [user?.id]);
  return (
    <>
      <DashboardHeader title="My Batches" description="Manage the status of each harvest batch." actions={user?.verified ? <Link href="/dashboard/operator/add-batch" className={buttonStyles("primary", "sm")}><PackagePlus className="h-4 w-4" aria-hidden />Add Batch</Link> : undefined} />
      {!user?.verified && <VerificationBanner />}
      <Loadable state={state} retry={retry} stats={false}>{(rows) => <BatchesTable initial={rows} verified={!!user?.verified} />}</Loadable>
      <PreviewNote>UI preview: status changes below apply to this page only and are not saved. The real transitions (open → dispatched → delivered, or cancelled) are enforced by the server during integration.</PreviewNote>
    </>
  );
}

function BatchesTable({ initial, verified }: { initial: Batch[]; verified: boolean }) {
  const { user } = useSession();
  const [rows, setRows] = useState(initial);
  const [pending, setPending] = useState<Pending>(null);
  const patch = (id: string, status: Batch["status"], msg: string) => { setRows((r) => r.map((b) => (b.id === id ? { ...b, status } : b))); toast.success(`${msg} (preview only)`); };

  const menu = (b: Batch): MenuItem[] => {
    const items: MenuItem[] = [{ label: "View Orders", href: `/dashboard/operator/my-batches/${b.id}` }];
    if (b.status === "open") {
      items.push({ label: "Edit", onSelect: () => setPending({ kind: "edit", batch: b }) });
      items.push({ label: "Mark Dispatched", onSelect: () => patch(b.id, "dispatched", "Marked as dispatched") });
      items.push({ label: "Cancel Batch", danger: true, onSelect: () => setPending({ kind: "cancel", batch: b }) });
      items.push({ label: "Delete", danger: true, disabled: b.soldKg > 0, onSelect: () => setPending({ kind: "delete", batch: b }) });
    }
    if (b.status === "dispatched") items.push({ label: "Mark Delivered", onSelect: () => patch(b.id, "delivered", "Marked as delivered") });
    return items;
  };

  return (
    <>
      <DataTable caption="My batches" columns={batchColumns((b) => <RowMenu label={`Actions for ${b.title}`} items={menu(b)} />)} rows={rows} rowKey={(b) => b.id}
        empty={<EmptyState title="No batches yet" description={verified ? "Create your first harvest batch." : "Batches can be created once you are verified."} action={verified ? <Link href="/dashboard/operator/add-batch" className={buttonStyles("primary")}>Add Batch</Link> : undefined} />} />
      <p className="text-meta mt-3 text-muted">Delete is only available for open batches with no sold kg.</p>

      <ConfirmDialog open={pending?.kind === "cancel"} onClose={() => setPending(null)} danger title="Cancel this batch?" confirmLabel="Cancel batch"
        description={pending ? `“${pending.batch.title}” will be cancelled and closed to new orders.` : ""} onConfirm={() => pending && patch(pending.batch.id, "cancelled", "Batch cancelled")}>
        <p className="rounded-xl bg-amber-soft p-3 text-sm font-medium text-amber-ink">Paid orders on this batch will become <strong>Refund Pending</strong>. This cannot be undone.</p>
      </ConfirmDialog>
      <ConfirmDialog open={pending?.kind === "delete"} onClose={() => setPending(null)} danger title="Delete this batch?" confirmLabel="Delete batch"
        description={pending ? `“${pending.batch.title}” will be removed permanently.` : ""} onConfirm={() => { if (pending) { setRows((r) => r.filter((b) => b.id !== pending.batch.id)); toast.success("Batch deleted (preview only)"); } }} />
      <Dialog open={pending?.kind === "edit"} onClose={() => setPending(null)} className="max-w-3xl" title="Edit batch" description="The form is pre-filled with the current batch details.">
        {pending?.kind === "edit" && user && <BatchForm operator={user} initial={pending.batch} submitLabel="Save changes" onDone={() => setPending(null)} />}
      </Dialog>
    </>
  );
}

export function BatchOrdersView({ id }: { id: string }) {
  const { state, retry } = useAsync(async () => ({ batch: await getBatch(id), orders: await listOrderRowsForBatch(id) }), [id]);
  return (
    <Loadable state={state} retry={retry}>{({ batch, orders }) => {
      if (!batch) return <EmptyState title="Batch not found" action={<Link href="/dashboard/operator/my-batches" className={buttonStyles("primary")}>Back to My Batches</Link>} />;
      const revenue = batch.status === "cancelled" ? 0 : batch.soldKg * batch.pricePerKg;
      return (
        <>
          <DashboardHeader title={batch.title} description={`${batch.cropName} · ${batch.district} · harvest ${formatDate(batch.harvestDate)}`} actions={<Link href="/dashboard/operator/my-batches" className={buttonStyles("secondary", "sm")}>← My Batches</Link>} />
          <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Total Orders" value={orders.length} icon={<ShoppingBasket className="h-4 w-4" aria-hidden />} />
            <StatCard label="Total Kg Sold" value={`${batch.soldKg} kg`} icon={<Scale className="h-4 w-4" aria-hidden />} />
            <StatCard label="Kg Left" value={`${Math.max(0, batch.totalKg - batch.soldKg)} kg`} icon={<Boxes className="h-4 w-4" aria-hidden />} />
            <StatCard label="Revenue" value={formatBDT(revenue)} icon={<CircleDollarSign className="h-4 w-4" aria-hidden />} accent />
          </div>
          <h2 className="text-h3 mb-3">Buyers</h2>
          <DataTable caption="Orders for this batch" rowKey={(o) => o.id} rows={orders}
            columns={[
              { key: "buyer", header: "Buyer", primary: true, cell: (o) => o.buyerName },
              { key: "phone", header: "Phone", cell: (o) => o.buyerPhone },
              { key: "dist", header: "District", cell: (o) => o.deliveryDistrict },
              { key: "addr", header: "Address", cell: (o) => <span className="block max-w-56">{o.deliveryAddress}</span> },
              { key: "qty", header: "Quantity", cell: (o) => `${o.quantityKg} kg` },
              { key: "amt", header: "Amount", cell: (o) => <strong>{formatBDT(o.amount)}</strong> },
              { key: "st", header: "Order", cell: (o) => <StatusBadge meta={orderStatusMeta[o.status]} /> },
              { key: "pay", header: "Payment", cell: (o) => <StatusBadge meta={paymentStateMeta[o.paymentState]} /> },
            ]}
            empty={<EmptyState title="No orders for this batch yet" description="Buyer orders will appear here once people start reserving kilos." />} />
          <PreviewNote>Synthetic data: the buyer rows are a small sample and are not meant to add up to the batch totals shown above.</PreviewNote>
        </>
      );
    }}</Loadable>
  );
}
