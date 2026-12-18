"use client";

import { BadgeCheck, Boxes, CircleDollarSign, Leaf, Plus, ShieldQuestion, Sprout, Users } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardHeader, ThumbCell, Toolbar } from "@/components/dashboard/parts";
import { Loadable } from "@/components/dashboard/Loadable";
import { PaymentBadges } from "@/components/dashboard/PaymentBadges";
import { Avatar } from "@/components/shared/Avatar";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button, buttonStyles } from "@/components/ui/Button";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { SelectInput, TextArea, TextInput, toolbarControl } from "@/components/ui/Field";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Pager } from "@/components/ui/Pager";
import { RowMenu } from "@/components/ui/RowMenu";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/States";
import { useAsync } from "@/hooks/useAsync";
import { useSession } from "@/hooks/useSession";
import { adminAnalytics, adminDashboard, createCrop, deleteCrop, listAdminBatches, listAdminPayments, listAdminUsers, listCrops, reconcileRefund, setBatchStatus, setOperatorVerified, setUserRole, setUserStatus, updateCrop, type CropInput } from "@/lib/data";
import { CATEGORIES } from "@/lib/categories";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import { ApiError } from "@/lib/http";
import { roleLabel } from "@/lib/nav";
import { batchStatusMeta, cropStatusMeta, deriveBatchStatus, operatorStatusMeta } from "@/lib/status";
import type { AppUser, Batch, BatchDisplayStatus, BatchStatus, Crop, CropCategory, Payment, Role } from "@/types/domain";

const AdminCharts = dynamic(() => import("./AdminCharts"), { ssr: false, loading: () => <Skeleton className="h-96 w-full rounded-2xl" /> });
const msg = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);
const useDebounced = (v: string, ms = 400) => { const [d, setD] = useState(v); useEffect(() => { const t = setTimeout(() => setD(v), ms); return () => clearTimeout(t); }, [v, ms]); return d; };

export function AdminOverview() {
  const { state, retry } = useAsync(async (s) => { const [d, a] = await Promise.all([adminDashboard(s), adminAnalytics(6, s)]); return { d, a }; }, []);
  return (
    <>
      <DashboardHeader title="Platform overview" description="Users, operators, batches and revenue — computed live from MongoDB." />
      <Loadable state={state} retry={retry}>{({ d: { stats }, a }) => (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-6">
            <StatCard label="Total Users" value={stats.totalUsers} hint={`${stats.totalBuyers} buyers`} icon={<Users className="h-4 w-4" aria-hidden />} />
            <StatCard label="Total Operators" value={stats.totalOperators} icon={<Sprout className="h-4 w-4" aria-hidden />} />
            <StatCard label="Awaiting Verification" value={stats.pendingVerification} hint="Operators to review" icon={<ShieldQuestion className="h-4 w-4" aria-hidden />} />
            <StatCard label="Total Batches" value={stats.totalBatches} icon={<Boxes className="h-4 w-4" aria-hidden />} />
            <StatCard label="Total Orders" value={stats.totalOrders} icon={<Boxes className="h-4 w-4" aria-hidden />} />
            <StatCard label="Verified Revenue" value={formatBDT(stats.validRevenue)} hint={stats.demoRevenue > 0 ? `+ ${formatBDT(stats.demoRevenue)} demo data (excluded)` : "Gateway-verified payments"} icon={<CircleDollarSign className="h-4 w-4" aria-hidden />} accent />
          </div>
          {stats.needsReconciliation > 0 && <p role="status" className="rounded-xl border border-amber/40 bg-amber-soft px-4 py-3 text-sm font-semibold text-amber-ink">{stats.needsReconciliation} payment{stats.needsReconciliation === 1 ? "" : "s"} need refund reconciliation — see Transactions.</p>}
          <AdminCharts data={a} />
        </div>
      )}</Loadable>
    </>
  );
}

/* ---------------------------------------------------------------- crops */
function CropForm({ initial, onDone }: { initial?: Crop; onDone: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [image, setImage] = useState(initial?.image ?? "");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim();
    const err: Record<string, string> = {};
    if (s("name").length < 2) err.name = "Enter the crop name.";
    if (!s("category")) err.category = "Select a category.";
    if (s("season").length < 3) err.season = "Enter the growing season.";
    if (!image) err.image = "Upload a crop image.";
    if (s("description").length < 10) err.description = "Add a short description (10+ characters).";
    setErrors(err);
    if (Object.keys(err).length) return toast.error("Please fix the highlighted fields.");
    const body: CropInput = { name: s("name"), category: s("category") as CropCategory, season: s("season"), description: s("description"), image, active: f.get("active") === "on" };
    setBusy(true);
    try { if (initial) await updateCrop(initial.id, body); else await createCrop(body); toast.success(initial ? "Crop updated." : "Crop added."); onDone(); }
    catch (ex) { if (ex instanceof ApiError && Object.keys(ex.fieldErrors).length) setErrors(ex.fieldErrors); toast.error(msg(ex, "Could not save the crop.")); }
    finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-4" aria-busy={busy}>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput label="Name" name="name" required defaultValue={initial?.name} error={errors.name} />
        <SelectInput label="Category" name="category" required defaultValue={initial?.category ?? ""} error={errors.category}><option value="" disabled>Select</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</SelectInput>
      </div>
      <TextInput label="Season" name="season" required defaultValue={initial?.season} error={errors.season} placeholder="e.g. May – July" />
      <ImageUpload label="Image" kind="crop" required value={image} onChange={setImage} error={errors.image} />
      <TextArea label="Description" name="description" required defaultValue={initial?.description} error={errors.description} rows={3} />
      <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" name="active" defaultChecked={initial?.active ?? true} className="h-5 w-5 rounded border-line accent-forest" />Active (available to operators)</label>
      <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={onDone}>Cancel</Button><Button type="submit" loading={busy}>{initial ? "Save changes" : "Add crop"}</Button></div>
    </form>
  );
}

export function AdminCrops() {
  const { state, retry, reload } = useAsync((s) => listCrops(s), []);
  const [dlg, setDlg] = useState<{ kind: "add" | "edit" | "delete" | "blocked"; crop?: Crop } | null>(null);
  const act = async (fn: () => Promise<unknown>, ok: string) => { try { await fn(); toast.success(ok); reload(); } catch (e) { toast.error(msg(e, "That action failed.")); reload(); } };
  const cols: Column<Crop>[] = [
    { key: "name", header: "Crop", primary: true, cell: (c) => <ThumbCell image={c.image} title={c.name} /> },
    { key: "cat", header: "Category", cell: (c) => c.category },
    { key: "season", header: "Season", cell: (c) => c.season },
    { key: "use", header: "Used by batches", cell: (c) => (c.inUse ? "Yes" : "No") },
    { key: "st", header: "Status", cell: (c) => <StatusBadge meta={cropStatusMeta[c.active ? "active" : "inactive"]} /> },
    { key: "act", header: "Actions", className: "w-16", cell: (c) => <RowMenu label={`Actions for ${c.name}`} items={[
      { label: "Edit", onSelect: () => setDlg({ kind: "edit", crop: c }) },
      { label: c.active ? "Deactivate" : "Activate", onSelect: () => void act(() => updateCrop(c.id, { active: !c.active }), `${c.name} ${c.active ? "deactivated" : "activated"}.`) },
      { label: "Delete", danger: true, onSelect: () => setDlg({ kind: c.inUse ? "blocked" : "delete", crop: c }) },
    ]} /> },
  ];
  return (
    <>
      <DashboardHeader title="Manage Crops" description="The catalogue operators choose from when creating batches." actions={<Button size="sm" icon={<Plus className="h-4 w-4" aria-hidden />} onClick={() => setDlg({ kind: "add" })}>Add Crop</Button>} />
      <Loadable state={state} retry={retry} stats={false}>{(rows) => (
        <DataTable caption="Crops" columns={cols} rows={rows} rowKey={(c) => c.id} empty={<EmptyState icon={<Leaf className="h-6 w-6" aria-hidden />} title="No crops yet" description="Add the first crop to the catalogue." action={<Button onClick={() => setDlg({ kind: "add" })}>Add Crop</Button>} />} />
      )}</Loadable>
      <Dialog open={dlg?.kind === "add"} onClose={() => setDlg(null)} title="Add crop" className="max-w-xl"><CropForm onDone={() => { setDlg(null); reload(); }} /></Dialog>
      <Dialog open={dlg?.kind === "edit"} onClose={() => setDlg(null)} title="Edit crop" className="max-w-xl">{dlg?.crop && <CropForm initial={dlg.crop} onDone={() => { setDlg(null); reload(); }} />}</Dialog>
      <ConfirmDialog open={dlg?.kind === "delete"} onClose={() => setDlg(null)} danger title="Delete this crop?" confirmLabel="Delete crop" description={dlg?.crop ? `“${dlg.crop.name}” is not used by any batch and can be deleted.` : ""} onConfirm={() => dlg?.crop && act(() => deleteCrop(dlg.crop!.id), "Crop deleted.")}>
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
type UserAction = { user: AppUser; kind: "verify" | "unverify" | "suspend" | "activate" | "role"; role?: Role };

export function AdminUsers() {
  const { user: me } = useSession();
  const [role, setRole] = useState<RoleFilter>("all");
  const [q, setQ] = useState("");
  const dq = useDebounced(q.trim());
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<UserAction | null>(null);
  const [roleChoice, setRoleChoice] = useState<Role>("user");
  const { state, retry, reload } = useAsync((s) => listAdminUsers({ role: role === "all" ? undefined : role, q: dq || undefined, page, perPage: 10 }, s), [role, dq, page]);

  const apply = async () => {
    if (!pending) return;
    const { user: u, kind } = pending;
    try {
      if (kind === "verify" || kind === "unverify") await setOperatorVerified(u.id, kind === "verify");
      else if (kind === "suspend" || kind === "activate") await setUserStatus(u.id, kind === "suspend" ? "suspended" : "active");
      else await setUserRole(u.id, roleChoice);
      toast.success(`${u.name} updated.`); reload();
    } catch (e) { toast.error(msg(e, "That change could not be applied.")); reload(); }
  };
  const cols: Column<AppUser>[] = [
    { key: "name", header: "User", primary: true, cell: (u) => <span className="flex min-w-0 items-center gap-3"><Avatar name={u.name} photo={u.photo} className="h-10 w-10" /><span className="min-w-0"><span className="block truncate font-bold text-forest-deep">{u.name}</span><span className="text-meta block truncate font-normal text-muted">{u.email}</span></span></span> },
    { key: "role", header: "Role", cell: (u) => <Badge tone={u.role === "admin" ? "info" : u.role === "operator" ? "amber" : "neutral"}>{roleLabel[u.role]}</Badge> },
    { key: "district", header: "District", cell: (u) => u.district },
    { key: "joined", header: "Joined", cell: (u) => formatDate(u.joinedAt) },
    { key: "ver", header: "Verification", cell: (u) => u.role === "operator" ? <StatusBadge meta={operatorStatusMeta[u.verified ? "verified" : "awaiting"]} /> : <span className="text-muted" aria-label="Not applicable">—</span> },
    { key: "acct", header: "Account", cell: (u) => u.status === "suspended" ? <Badge tone="amber">Suspended</Badge> : <Badge tone="neutral">Active</Badge> },
    { key: "act", header: "Actions", className: "w-16", cell: (u) => {
      if (u.id === me?.id) return <span className="text-meta text-muted">You</span>;
      const items = [] as { label: string; danger?: boolean; icon?: React.ReactNode; onSelect: () => void }[];
      if (u.role === "operator") items.push(u.verified ? { label: "Withdraw verification", danger: true, onSelect: () => setPending({ user: u, kind: "unverify" }) } : { label: "Verify operator", icon: <BadgeCheck className="h-4 w-4" aria-hidden />, onSelect: () => setPending({ user: u, kind: "verify" }) });
      if (u.role !== "admin") items.push(u.status === "suspended" ? { label: "Reactivate account", onSelect: () => setPending({ user: u, kind: "activate" }) } : { label: "Suspend account", danger: true, onSelect: () => setPending({ user: u, kind: "suspend" }) });
      items.push({ label: "Change role…", onSelect: () => { setRoleChoice(u.role); setPending({ user: u, kind: "role" }); } });
      return <RowMenu label={`Actions for ${u.name}`} items={items} />;
    } },
  ];
  const copy: Record<UserAction["kind"], { title: string; confirm: string; danger: boolean; text: (u: AppUser) => string }> = {
    verify: { title: "Verify this operator?", confirm: "Verify operator", danger: false, text: (u) => `${u.farmName ?? u.name} will be able to create harvest batches.` },
    unverify: { title: "Withdraw verification?", confirm: "Withdraw verification", danger: true, text: (u) => `${u.farmName ?? u.name} will no longer be able to create or manage batches or receive new orders.` },
    suspend: { title: "Suspend this account?", confirm: "Suspend account", danger: true, text: (u) => `${u.name} will be signed out everywhere and blocked from signing in.` },
    activate: { title: "Reactivate this account?", confirm: "Reactivate", danger: false, text: (u) => `${u.name} will be able to sign in again.` },
    role: { title: "Change role?", confirm: "Change role", danger: true, text: (u) => `Changing ${u.name}'s role resets operator verification. Accounts that own batches or orders cannot change role.` },
  };
  return (
    <>
      <DashboardHeader title="Manage Users" description="Verify farmer groups, manage accounts and roles. You cannot change your own role or status." />
      <Toolbar>
        <FilterTabs label="Filter by role" value={role} onChange={(v) => { setRole(v); setPage(1); }} options={[{ value: "all", label: "All" }, { value: "user", label: "Buyers" }, { value: "operator", label: "Operators" }, { value: "admin", label: "Admins" }]} />
        <input type="search" aria-label="Search users" placeholder="Search name, email or farm" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className={`${toolbarControl} sm:max-w-xs`} />
      </Toolbar>
      <Loadable state={state} retry={retry} stats={false}>{(res) => (
        <>
          <DataTable caption="Users" columns={cols} rows={res.items} rowKey={(u) => u.id} empty={<EmptyState title="No users found" description="Try another role filter or search." />} />
          <Pager page={res.page} pageCount={res.pageCount} total={res.total} onPage={setPage} noun="users" />
        </>
      )}</Loadable>
      <ConfirmDialog open={!!pending} onClose={() => setPending(null)} danger={pending ? copy[pending.kind].danger : false} confirmLabel={pending ? copy[pending.kind].confirm : "Confirm"}
        title={pending ? copy[pending.kind].title : ""} description={pending ? copy[pending.kind].text(pending.user) : ""} onConfirm={apply}>
        {pending?.kind === "role" && (
          <SelectInput label="New role" value={roleChoice} onChange={(e) => setRoleChoice(e.target.value as Role)}>
            <option value="user">Buyer</option><option value="operator">Operator</option><option value="admin">Admin</option>
          </SelectInput>
        )}
      </ConfirmDialog>
    </>
  );
}

/* -------------------------------------------------------------- batches */
type BatchFilter = BatchDisplayStatus | "all";
export function AdminBatches() {
  const [f, setF] = useState<BatchFilter>("all");
  const [q, setQ] = useState("");
  const dq = useDebounced(q.trim());
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<{ batch: Batch; to: BatchStatus } | null>(null);
  const status = f === "open" || f === "dispatched" || f === "delivered" || f === "cancelled" ? f : undefined;
  const { state, retry, reload } = useAsync((s) => listAdminBatches({ q: dq || undefined, status, page, perPage: 10 }, s), [dq, status, page]);
  const cols: Column<Batch>[] = [
    { key: "t", header: "Batch", primary: true, cell: (b) => <ThumbCell image={b.image} title={b.title} sub={b.district} href={`/batches/${b.id}`} /> },
    { key: "op", header: "Operator", cell: (b) => <span><span className="block">{b.operatorName}</span><span className="text-meta text-muted">{b.farmName}{b.operatorVerified ? " · verified" : " · unverified"}</span></span> },
    { key: "crop", header: "Crop", cell: (b) => b.cropName },
    { key: "d", header: "Harvest date", cell: (b) => formatDate(b.harvestDate) },
    { key: "s", header: "Sold / Total", cell: (b) => `${b.soldKg} / ${b.totalKg} kg` },
    { key: "st", header: "Status", cell: (b) => <StatusBadge meta={batchStatusMeta[deriveBatchStatus(b)]} /> },
    { key: "act", header: "Actions", className: "w-16", cell: (b) => b.status === "open" || b.status === "dispatched" ? <RowMenu label={`Actions for ${b.title}`} items={[
      ...(b.status === "open" ? [{ label: "Mark dispatched", onSelect: () => setPending({ batch: b, to: "dispatched" as const }) }, { label: "Cancel batch", danger: true, onSelect: () => setPending({ batch: b, to: "cancelled" as const }) }] : []),
      ...(b.status === "dispatched" ? [{ label: "Mark delivered", onSelect: () => setPending({ batch: b, to: "delivered" as const }) }] : []),
    ]} /> : <span className="text-muted" aria-label="No actions">—</span> },
  ];
  const options: { value: BatchFilter; label: string }[] = [{ value: "all", label: "All" }, { value: "open", label: "Open" }, { value: "dispatched", label: "Dispatched" }, { value: "delivered", label: "Delivered" }, { value: "cancelled", label: "Cancelled" }];
  return (
    <>
      <DashboardHeader title="All Batches" description="Every harvest batch on the platform. Administrators can advance or cancel a batch." />
      <Toolbar>
        <FilterTabs label="Filter by status" value={f} onChange={(v) => { setF(v); setPage(1); }} options={options} />
        <input type="search" aria-label="Search batches" placeholder="Search title, crop or district" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className={`${toolbarControl} sm:max-w-xs`} />
      </Toolbar>
      <Loadable state={state} retry={retry} stats={false}>{(res) => (
        <>
          <DataTable caption="All batches" columns={cols} rows={res.items} rowKey={(b) => b.id} empty={<EmptyState title="No batches match" action={<button onClick={() => { setF("all"); setQ(""); }} className={buttonStyles("secondary")}>Clear filters</button>} />} />
          <Pager page={res.page} pageCount={res.pageCount} total={res.total} onPage={setPage} noun="batches" />
        </>
      )}</Loadable>
      <ConfirmDialog open={!!pending} onClose={() => setPending(null)} danger={pending?.to === "cancelled"} confirmLabel="Confirm" title={pending?.to === "cancelled" ? "Cancel this batch?" : `Mark as ${pending?.to}?`}
        description={pending ? `“${pending.batch.title}” by ${pending.batch.farmName}.${pending.to === "cancelled" ? " Paid orders become Refund Pending." : ""}` : ""}
        onConfirm={async () => { if (!pending) return; try { await setBatchStatus(pending.batch.id, pending.to); toast.success("Batch updated."); reload(); } catch (e) { toast.error(msg(e, "Could not update the batch.")); reload(); } }} />
    </>
  );
}

/* --------------------------------------------------------- transactions */
type PayFilter = "all" | "VALID" | "FAILED" | "CANCELLED";
export function AdminTransactions() {
  const [f, setF] = useState<PayFilter>("all");
  const [q, setQ] = useState("");
  const dq = useDebounced(q.trim());
  const [page, setPage] = useState(1);
  const [rec, setRec] = useState<Payment | null>(null);
  const [ref, setRef] = useState(""), [refErr, setRefErr] = useState<string | null>(null);
  const { state, retry, reload } = useAsync((s) => listAdminPayments({ status: f === "all" ? undefined : f, q: dq || undefined, page, perPage: 10 }, s), [f, dq, page]);
  const cols: Column<Payment>[] = [
    { key: "tx", header: "Transaction ID", primary: true, cell: (p) => <code className="text-xs font-bold">{p.transactionId}</code> },
    { key: "o", header: "Order", cell: (p) => <code className="text-xs">{p.orderId.slice(-8)}</code> },
    { key: "b", header: "Buyer", cell: (p) => p.buyerName },
    { key: "op", header: "Operator", cell: (p) => p.operatorName },
    { key: "a", header: "Amount", cell: (p) => <strong>{formatBDT(p.amount)} <span className="text-meta font-normal text-muted">{p.currency ?? "BDT"}</span></strong> },
    { key: "s", header: "State", cell: (p) => <PaymentBadges p={p} /> },
    { key: "d", header: "Date", cell: (p) => formatDateTime(p.paidAt) },
    { key: "r", header: "Reconcile", cell: (p) => p.refundStatus === "pending" && !p.synthetic ? <Button size="sm" variant="secondary" onClick={() => { setRec(p); setRef(""); setRefErr(null); }}>Record refund</Button> : <span className="text-muted" aria-label="Nothing to reconcile">—</span> },
  ];
  return (
    <>
      <DashboardHeader title="Transactions" description="Payment records reported by the gateway. Administrators cannot create or alter gateway results — only record a completed refund." />
      <Loadable state={state} retry={retry} stats={false}>{(res) => (
        <>
          <div className="mb-5 grid max-w-3xl gap-3 sm:grid-cols-3">
            <StatCard label="Verified revenue" value={formatBDT(res.verifiedRevenue)} hint="Sandbox/live, allocated, not refunded" icon={<CircleDollarSign className="h-4 w-4" aria-hidden />} accent />
            <StatCard label="Demo data (excluded)" value={formatBDT(res.demoRevenue)} hint="Seeded synthetic records" icon={<CircleDollarSign className="h-4 w-4" aria-hidden />} />
            <StatCard label="Needs reconciliation" value={res.needsReconciliation} hint="Refund pending, non-synthetic" icon={<ShieldQuestion className="h-4 w-4" aria-hidden />} />
          </div>
          <Toolbar>
            <FilterTabs label="Filter by payment status" value={f} onChange={(v) => { setF(v); setPage(1); }} options={[{ value: "all", label: "All" }, { value: "VALID", label: "VALID" }, { value: "FAILED", label: "FAILED" }, { value: "CANCELLED", label: "CANCELLED" }]} />
            <input type="search" aria-label="Search by transaction id" placeholder="Search transaction ID" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className={`${toolbarControl} sm:max-w-xs`} />
          </Toolbar>
          <DataTable caption="Transactions" columns={cols} rows={res.items} rowKey={(p) => p.id} empty={<EmptyState title="No transactions match" action={<button onClick={() => { setF("all"); setQ(""); }} className={buttonStyles("secondary")}>Clear filters</button>} />} />
          <Pager page={res.page} pageCount={res.pageCount} total={res.total} onPage={setPage} noun="transactions" />
        </>
      )}</Loadable>
      <Dialog open={!!rec} onClose={() => setRec(null)} title="Record a completed refund" description={rec ? `Transaction ${rec.transactionId} — ${formatBDT(rec.amount)}` : ""}
        footer={<><Button variant="secondary" onClick={() => setRec(null)}>Cancel</Button><Button onClick={async () => {
          if (!rec) return;
          if (!/^[A-Za-z0-9._-]{6,80}$/.test(ref.trim())) return setRefErr("Enter the gateway refund reference (6–80 letters, digits, . _ -).");
          try { await reconcileRefund(rec.id, ref.trim()); toast.success("Refund recorded."); setRec(null); reload(); } catch (e) { setRefErr(msg(e, "Could not record the refund.")); }
        }}>Record refund</Button></>}>
        <p className="mb-4 text-sm text-muted">Only record a refund that has <strong className="text-ink">already been completed</strong> with the payment gateway. The reference is kept in the audit trail. This does not move any money.</p>
        <TextInput label="Gateway refund reference" value={ref} onChange={(e) => { setRef(e.target.value); setRefErr(null); }} error={refErr ?? undefined} required />
      </Dialog>
    </>
  );
}
