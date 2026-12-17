"use client";

import { Info, Minus, Plus, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Field, SelectInput, TextArea, TextInput } from "@/components/ui/Field";
import { useSession } from "@/hooks/useSession";
import { DISTRICTS } from "@/lib/districts";
import { formatBDT } from "@/lib/format";
import { batchStatusMeta, deriveBatchStatus } from "@/lib/status";
import type { Batch } from "@/types/domain";

const unavailable: Record<string, string> = {
  sold_out: "This batch is fully reserved. Browse other open harvests or check back for the farmer's next lot.",
  harvest_closed: "The planned harvest date has passed, so new pre-orders are closed for this batch.",
  dispatched: "This batch has been dispatched to buyers. Pre-orders are closed.",
  delivered: "This batch has been delivered. Pre-orders are closed.",
  cancelled: "This batch was cancelled by the operator. Paid orders move to Refund Pending.",
};

function Summary({ qty, batch }: { qty: number; batch: Batch }) {
  const valid = qty > 0;
  const sub = valid ? qty * batch.pricePerKg : 0;
  const total = valid ? sub + batch.deliveryCharge : 0;
  return (
    <dl className="space-y-2 rounded-xl bg-ivory p-4 text-sm" aria-live="polite">
      <div className="flex justify-between"><dt className="text-muted">{valid ? qty : 0} kg × {formatBDT(batch.pricePerKg)}</dt><dd className="font-semibold">{formatBDT(sub)}</dd></div>
      <div className="flex justify-between"><dt className="text-muted">Delivery charge</dt><dd className="font-semibold">{formatBDT(batch.deliveryCharge)}</dd></div>
      <div className="flex justify-between border-t border-line pt-2 text-base"><dt className="font-bold">Total</dt><dd className="font-extrabold text-forest-deep">{formatBDT(total)}</dd></div>
    </dl>
  );
}

export function OrderPanel({ batch }: { batch: Batch }) {
  const { user } = useSession();
  const status = deriveBatchStatus(batch);
  const available = Math.max(0, batch.totalKg - batch.soldKg);
  const [qty, setQty] = useState<number>(batch.minOrderKg);
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [district, setDistrict] = useState(user?.district ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const shell = (children: React.ReactNode) => (
    <aside aria-label="Pre-order" className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-card lg:sticky lg:top-24">{children}</aside>
  );

  if (status !== "open") {
    return shell(<>
      <p className="text-h3">{batchStatusMeta[status].label}</p>
      <p className="mt-2 flex gap-2 text-sm text-muted"><Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{unavailable[status]}</p>
      <Link href="/batches" className={buttonStyles("secondary", "md", "mt-5 w-full")}>Browse open harvests</Link>
    </>);
  }
  if (!user) {
    return shell(<>
      <p className="text-h3">Pre-order this harvest</p>
      <p className="mt-2 text-sm text-muted">Log in as a buyer to reserve kilos from this batch.</p>
      <div className="my-5"><Summary qty={batch.minOrderKg} batch={batch} /><p className="text-meta mt-2 text-muted">Example for the minimum order of {batch.minOrderKg} kg.</p></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Link href={`/login?next=/batches/${batch.id}`} className={buttonStyles("primary", "md")}>Login to order</Link>
        <Link href={`/register?next=/batches/${batch.id}`} className={buttonStyles("secondary", "md")}>Create account</Link>
      </div>
    </>);
  }
  if (user.role !== "user") {
    return shell(<>
      <p className="flex items-center gap-2 text-h3"><ShieldAlert className="h-5 w-5 text-amber" aria-hidden />Buyers only</p>
      <p className="mt-2 text-sm text-muted">{user.role === "operator" ? "Operator accounts list harvests and cannot place pre-orders." : "Admin accounts manage the platform and cannot place pre-orders."} Sign in with a buyer account to order.</p>
    </>);
  }

  const bump = (d: number) => setQty((q) => Math.max(0, Math.min(available, (Number.isFinite(q) ? q : 0) + d)));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (!Number.isInteger(qty) || qty < 1) err.qty = "Enter a whole number of kilograms.";
    else if (qty < batch.minOrderKg) err.qty = `The minimum order is ${batch.minOrderKg} kg.`;
    else if (qty > available) err.qty = `Only ${available} kg are still available.`;
    if (!/^01[3-9][\d-]{8,10}$/.test(phone.replace(/\s/g, ""))) err.phone = "Enter a valid Bangladeshi mobile number, e.g. 01700-000000.";
    if (!district) err.district = "Select a delivery district.";
    if (address.trim().length < 8) err.address = "Enter the full delivery address (at least 8 characters).";
    setErrors(err);
    if (Object.keys(err).length) { toast.error("Please fix the highlighted fields."); return; }
    toast.info("Preview only: no order was created and no payment was started.");
  };

  return shell(
    <form onSubmit={submit} noValidate className="space-y-4">
      <p className="text-h3">Pre-order this harvest</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <TextInput label="Buyer name" value={user.name} readOnly />
        <TextInput label="Email" value={user.email} readOnly />
      </div>
      <TextInput label="Phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone} required inputMode="tel" autoComplete="tel" />
      <SelectInput label="Delivery district" value={district} onChange={(e) => setDistrict(e.target.value)} error={errors.district} required>
        <option value="">Select district</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}
      </SelectInput>
      <TextArea label="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} error={errors.address} required rows={3} autoComplete="street-address" />
      <Field label="Quantity (kg)" error={errors.qty} hint={`Min ${batch.minOrderKg} kg · ${available} kg available`} required>
        {(a) => (
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Decrease quantity" onClick={() => bump(-1)} disabled={qty <= 0} className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line hover:bg-sage-soft disabled:opacity-40"><Minus className="h-4 w-4" aria-hidden /></button>
            <input id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} type="number" inputMode="numeric" min={batch.minOrderKg} max={available} value={Number.isFinite(qty) ? qty : ""} onChange={(e) => setQty(e.target.value === "" ? NaN : Number(e.target.value))}
              className="h-12 w-full min-w-0 rounded-xl border border-line bg-white text-center text-lg font-bold focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/25 aria-[invalid=true]:border-danger" />
            <button type="button" aria-label="Increase quantity" onClick={() => bump(1)} disabled={qty >= available} className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line hover:bg-sage-soft disabled:opacity-40"><Plus className="h-4 w-4" aria-hidden /></button>
          </div>
        )}
      </Field>
      <Summary qty={qty} batch={batch} />
      <Button type="submit" size="lg" className="w-full">Continue to payment</Button>
      <p className="text-meta text-center text-muted">UI preview: this does not create an order or start a payment.</p>
    </form>
  );
}
