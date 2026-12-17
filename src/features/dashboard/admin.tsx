"use client";

import { BadgeCheck, Boxes, CircleDollarSign, Leaf, Plus, ShieldQuestion, Sprout, Users } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardHeader, PreviewNote, ThumbCell, Toolbar } from "@/components/dashboard/parts";
import { Loadable } from "@/components/dashboard/Loadable";
import { Avatar } from "@/components/shared/Avatar";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button, buttonStyles } from "@/components/ui/Button";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Field, SelectInput, TextArea, TextInput } from "@/components/ui/Field";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { RowMenu } from "@/components/ui/RowMenu";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/States";
import { useAsync } from "@/hooks/useAsync";
import { listAllBatches, listCrops, listPayments, listUsers } from "@/lib/data";
import { CATEGORIES } from "@/lib/categories";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import { batchStatusMeta, cropStatusMeta, deriveBatchStatus, gatewayStatusMeta, operatorStatusMeta } from "@/lib/status";
import { roleLabel } from "@/lib/nav";
import type { AppUser, Batch, BatchDisplayStatus, Crop, GatewayStatus, Payment, Role } from "@/types/domain";

const AdminCharts = dynamic(() => import("./AdminCharts"), { ssr: false, loading: () => <Skeleton className="h-96 w-full rounded-2xl" /> });

export function AdminOverview() {
  const { state, retry } = useAsync(async () => ({ users: await listUsers(), batches: await listAllBatches(), payments: await listPayments() }), []);
  return (
    <>
      <DashboardHeader title="Platform overview" description="Users, operators, batches and revenue." />
      <Loadable state={state} retry={retry}>{({ users, batches, payments }) => {
        const operators = users.filter((u) => u.role === "operator");
        const revenue = payments.filter((p) => p.status === "VALID").reduce((s, p) => s + p.amount, 0);
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <StatCard label="Total Users" value={users.length} icon={<Users className="h-4 w-4" aria-hidden />} />
              <StatCard label="Total Operators" value={operators.length} icon={<Sprout className="h-4 w-4" aria-hidden />} />
              <StatCard label="Awaiting Verification" value={operators.filter((o) => !o.verified).length} hint="Operators to review" icon={<ShieldQuestion className="h-4 w-4" aria-hidden />} />
              <StatCard label="Total Batches" value={batches.length} icon={<Boxes className="h-4 w-4" aria-hidden />} />
              <StatCard label="Total Revenue" value={formatBDT(revenue)} hint="Valid payments" icon={<CircleDollarSign className="h-4 w-4" aria-hidden />} accent />
            </div>
            <AdminCharts />
            <PreviewNote>Chart data is synthetic. The shape matches the future MongoDB aggregation results; no aggregation is implemented yet.</PreviewNote>
          </div>
        );
      }}</Loadable>
    </>
  );
}

/* ---------------------------------------------------------------- crops */
function CropForm({ initial, onDone }: { initial?: Crop; onDone: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<string | null>(initial?.image ?? null);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const err: Record<string, string> = {};
    if (String(f.get("name")).trim().length < 2) err.name = "Enter the crop name.";
    if (!f.get("category")) err.category = "Select a category.";
    if (String(f.get("season")).trim().length < 3) err.season = "Enter the growing season.";
    if (!preview) err.image = "Add a crop image.";
    if (String(f.get("description")).trim().length < 10) err.description = "Add a short description (10+ characters).";
    setErrors(err);
    if (Object.keys(err).length) return toast.error("Please fix the highlighted fields.");
    toast.success(`Preview only: crop ${initial ? "changes" : ""} validated but not saved.`);
    onDone();
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput label="Name" name="name" required defaultValue={initial?.name} error={errors.name} />
        <SelectInput label="Category" name="category" required defaultValue={initial?.category ?? ""} error={errors.category}><option value="" disabled>Select</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</SelectInput>
      </div>
      <TextInput label="Season" name="season" required defaultValue={initial?.season} error={errors.season} placeholder="e.g. May – July" />
      <Field label="Image" required error={errors.image} hint="Preview only — not uploaded.">
        {(a) => <input id={a.id} type="file" accept="image/*" aria-describedby={a.describedBy} aria-invalid={a.invalid} onChange={(e) => { const file = e.target.files?.[0]; if (file) setPreview(URL.createObjectURL(file)); }} className="block w-full text-sm text-muted file:mr-4 file:h-11 file:cursor-pointer file:rounded-full file:border-0 file:bg-sage-soft file:px-5 file:font-semibold file:text-forest" />}
      </Field>
      <TextArea label="Description" name="description" required defaultValue={initial?.description} error={errors.description} rows={3} />
      <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" name="active" defaultChecked={initial?.active ?? true} className="h-5 w-5 rounded border-line accent-forest" />Active (available to operators)</label>
      <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={onDone}>Cancel</Button><Button type="submit">{initial ? "Save changes" : "Add crop"}</Button></div>
    </form>
  );
}

export function AdminCrops() {
  const { state, retry } = useAsync(listCrops, []);
  return (
    <Loadable state={state} retry={retry} stats={false}>{(crops) => <CropsTable initial={crops} />}</Loadable>
  );
}

function CropsTable({ initial }: { initial: Crop[] }) {
  const [rows, setRows] = useState(initial);
  const [dlg, setDlg] = useState<{ kind: "add" | "edit" | "delete" | "blocked"; crop?: Crop } | null>(null);
  const toggle = (c: Crop) => { setRows((r) => r.map((x) => (x.id === c.id ? { ...x, active: !x.active } : x))); toast.success(`${c.name} ${c.active ? "deactivated" : "activated"} (preview only)`); };
  const cols: Column<Crop>[] = [
    { key: "name", header: "Crop", primary: true, cell: (c) => <ThumbCell image={c.image} title={c.name} /> },
    { key: "cat", header: "Category", cell: (c) => c.category },
    { key: "season", header: "Season", cell: (c) => c.season },
    { key: "st", header: "Status", cell: (c) => <StatusBadge meta={cropStatusMeta[c.active ? "active" : "inactive"]} /> },
    { key: "act", header: "Actions", className: "w-16", cell: (c) => <RowMenu label={`Actions for ${c.name}`} items={[
      { label: "Edit", onSelect: () => setDlg({ kind: "edit", crop: c }) },
      { label: c.active ? "Deactivate" : "Activate", onSelect: () => toggle(c) },
      { label: "Delete", danger: true, onSelect: () => setDlg({ kind: c.inUse ? "blocked" : "delete", crop: c }) },
    ]} /> },
  ];
  return (
    <>
      <DashboardHeader title="Manage Crops" description="The catalogue operators choose from when creating batches." actions={<Button size="sm" icon={<Plus className="h-4 w-4" aria-hidden />} onClick={() => setDlg({ kind: "add" })}>Add Crop</Button>} />
      <DataTable caption="Crops" columns={cols} rows={rows} rowKey={(c) => c.id} empty={<EmptyState icon={<Leaf className="h-6 w-6" aria-hidden />} title="No crops yet" description="Add the first crop to the catalogue." action={<Button onClick={() => setDlg({ kind: "add" })}>Add Crop</Button>} />} />
      <PreviewNote>UI preview: changes apply to this page only. Crop APIs are connected during backend integration.</PreviewNote>
      <Dialog open={dlg?.kind === "add"} onClose={() => setDlg(null)} title="Add crop" className="max-w-xl"><CropForm onDone={() => setDlg(null)} /></Dialog>
      <Dialog open={dlg?.kind === "edit"} onClose={() => setDlg(null)} title="Edit crop" className="max-w-xl">{dlg?.crop && <CropForm initial={dlg.crop} onDone={() => setDlg(null)} />}</Dialog>
      <ConfirmDialog open={dlg?.kind === "delete"} onClose={() => setDlg(null)} danger title="Delete this crop?" confirmLabel="Delete crop" description={dlg?.crop ? `“${dlg.crop.name}” is not used by any batch and can be deleted.` : ""} onConfirm={() => { if (dlg?.crop) { setRows((r) => r.filter((x) => x.id !== dlg.crop!.id)); toast.success("Crop deleted (preview only)"); } }}>
        <p className="text-sm text-muted">Crops that are associated with batches cannot be deleted — deactivate them instead.</p>
      </ConfirmDialog>
      <Dialog open={dlg?.kind === "blocked"} onClose={() => setDlg(null)} title="This crop cannot be deleted" description={dlg?.crop ? `“${dlg.crop.name}” is associated with existing batches.` : ""} footer={<Button onClick={() => setDlg(null)}>Understood</Button>}>
        <p className="text-sm text-muted">Crops used by batches cannot be deleted. You can <strong className="text-ink">deactivate</strong> the crop so operators can no longer pick it for new batches.</p>
      </Dialog>
    </>
  );
}

/* ---------------------------------------------------------------- users */
type RoleFilter = Role | "all";
export function AdminUsers() {
  const { state, retry } = useAsync(listUsers, []);
  return <Loadable state={state} retry={retry} stats={false}>{(users) => <UsersTable initial={users} />}</Loadable>;
}

function UsersTable({ initial }: { initial: AppUser[] }) {
  const [rows, setRows] = useState(initial);
  const [role, setRole] = useState<RoleFilter>("all");
  const [pending, setPending] = useState<{ user: AppUser; verify: boolean } | null>(null);
  const shown = rows.filter((u) => role === "all" || u.role === role);
  const cols: Column<AppUser>[] = [
    { key: "name", header: "User", primary: true, cell: (u) => <span className="flex min-w-0 items-center gap-3"><Avatar name={u.name} photo={u.photo} className="h-10 w-10" /><span className="min-w-0"><span className="block truncate font-bold text-forest-deep">{u.name}</span><span className="text-meta block truncate font-normal text-muted">{u.email}</span></span></span> },
    { key: "role", header: "Role", cell: (u) => <Badge tone={u.role === "admin" ? "info" : u.role === "operator" ? "amber" : "neutral"}>{roleLabel[u.role]}</Badge> },
    { key: "district", header: "District", cell: (u) => u.district },
    { key: "joined", header: "Joined", cell: (u) => formatDate(u.joinedAt) },
    { key: "ver", header: "Verification", cell: (u) => u.role === "operator" ? <StatusBadge meta={operatorStatusMeta[u.verified ? "verified" : "awaiting"]} /> : <span className="text-muted" aria-label="Not applicable">—</span> },
    { key: "act", header: "Actions", className: "w-16", cell: (u) => u.role === "operator" ? <RowMenu label={`Actions for ${u.name}`} items={[u.verified ? { label: "Unverify operator", danger: true, onSelect: () => setPending({ user: u, verify: false }) } : { label: "Verify operator", icon: <BadgeCheck className="h-4 w-4" aria-hidden />, onSelect: () => setPending({ user: u, verify: true }) }]} /> : null },
  ];
  return (
    <>
      <DashboardHeader title="Manage Users" description="Verify farmer groups so they can publish harvest batches." />
      <Toolbar><FilterTabs label="Filter by role" value={role} onChange={setRole} options={[{ value: "all", label: "All" }, { value: "user", label: "Buyers" }, { value: "operator", label: "Operators" }, { value: "admin", label: "Admins" }]} /></Toolbar>
      <DataTable caption="Users" columns={cols} rows={shown} rowKey={(u) => u.id} empty={<EmptyState title={`No ${role === "operator" ? "operators" : "users"} found`} description="Try another role filter." />} />
      <PreviewNote>UI preview: verification changes apply to this page only. Account deletion and other administrative permissions are intentionally not offered.</PreviewNote>
      <ConfirmDialog open={!!pending} onClose={() => setPending(null)} danger={pending ? !pending.verify : false} confirmLabel={pending?.verify ? "Verify operator" : "Unverify operator"}
        title={pending?.verify ? "Verify this operator?" : "Unverify this operator?"}
        description={pending ? (pending.verify ? `${pending.user.farmName} will be able to create harvest batches.` : `${pending.user.farmName} will no longer be able to create new batches.`) : ""}
        onConfirm={() => { if (pending) { setRows((r) => r.map((u) => (u.id === pending.user.id ? { ...u, verified: pending.verify } : u))); toast.success(`${pending.user.name} ${pending.verify ? "verified" : "unverified"} (preview only)`); } }} />
    </>
  );
}

/* -------------------------------------------------------------- batches */
type BatchFilter = BatchDisplayStatus | "all";
export function AdminBatches() {
  const { state, retry } = useAsync(listAllBatches, []);
  const [f, setF] = useState<BatchFilter>("all");
  const cols: Column<Batch>[] = [
    { key: "t", header: "Batch", primary: true, cell: (b) => <ThumbCell image={b.image} title={b.title} sub={b.district} /> },
    { key: "op", header: "Operator", cell: (b) => <span><span className="block">{b.operatorName}</span><span className="text-meta text-muted">{b.farmName}</span></span> },
    { key: "crop", header: "Crop", cell: (b) => b.cropName },
    { key: "d", header: "Harvest date", cell: (b) => formatDate(b.harvestDate) },
    { key: "s", header: "Sold / Total", cell: (b) => `${b.soldKg} / ${b.totalKg} kg` },
    { key: "st", header: "Status", cell: (b) => <StatusBadge meta={batchStatusMeta[deriveBatchStatus(b)]} /> },
  ];
  const options: { value: BatchFilter; label: string }[] = [{ value: "all", label: "All" }, ...(Object.keys(batchStatusMeta) as BatchDisplayStatus[]).map((k) => ({ value: k, label: batchStatusMeta[k].label }))];
  return (
    <>
      <DashboardHeader title="All Batches" description="Read-only view of every harvest batch on the platform." />
      <Loadable state={state} retry={retry} stats={false}>{(rows) => (
        <>
          <div className="mb-4"><FilterTabs label="Filter by status" value={f} onChange={setF} options={options} /></div>
          <DataTable caption="All batches" columns={cols} rows={rows.filter((b) => f === "all" || deriveBatchStatus(b) === f)} rowKey={(b) => b.id} empty={<EmptyState title="No batches with this status" action={<button onClick={() => setF("all")} className={buttonStyles("secondary")}>Show all</button>} />} />
        </>
      )}</Loadable>
    </>
  );
}

/* --------------------------------------------------------- transactions */
type PayFilter = GatewayStatus | "all";
export function AdminTransactions() {
  const { state, retry } = useAsync(listPayments, []);
  const [f, setF] = useState<PayFilter>("all");
  const cols: Column<Payment>[] = [
    { key: "tx", header: "Transaction ID", primary: true, cell: (p) => <code className="text-xs font-bold">{p.transactionId}</code> },
    { key: "b", header: "Buyer", cell: (p) => p.buyerName },
    { key: "o", header: "Operator", cell: (p) => p.operatorName },
    { key: "c", header: "Crop", cell: (p) => p.cropName },
    { key: "a", header: "Amount", cell: (p) => <strong>{formatBDT(p.amount)}</strong> },
    { key: "m", header: "Method", cell: (p) => p.method },
    { key: "s", header: "Status", cell: (p) => <StatusBadge meta={gatewayStatusMeta[p.status]} /> },
    { key: "d", header: "Date", cell: (p) => formatDateTime(p.paidAt) },
  ];
  return (
    <>
      <DashboardHeader title="Transactions" description="Every payment attempt reported by the gateway." />
      <Loadable state={state} retry={retry} stats={false}>{(rows) => {
        const valid = rows.filter((p) => p.status === "VALID").reduce((s, p) => s + p.amount, 0);
        return (
          <>
            <div className="mb-5 max-w-xs"><StatCard label="Total valid revenue" value={formatBDT(valid)} hint="VALID payments only" icon={<CircleDollarSign className="h-4 w-4" aria-hidden />} accent /></div>
            <div className="mb-4"><FilterTabs label="Filter by payment status" value={f} onChange={setF} options={[{ value: "all", label: "All" }, { value: "VALID", label: "VALID" }, { value: "FAILED", label: "FAILED" }, { value: "CANCELLED", label: "CANCELLED" }]} /></div>
            <DataTable caption="Transactions" columns={cols} rows={rows.filter((p) => f === "all" || p.status === f)} rowKey={(p) => p.id} empty={<EmptyState title="No transactions with this status" action={<button onClick={() => setF("all")} className={buttonStyles("secondary")}>Show all</button>} />} />
            <PreviewNote>Synthetic transactions for UI review only. Transaction IDs are invented and are not gateway records.</PreviewNote>
          </>
        );
      }}</Loadable>
    </>
  );
}
