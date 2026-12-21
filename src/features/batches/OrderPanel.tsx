"use client";

import { Info, Minus, Plus, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Field, SelectInput, TextArea, TextInput } from "@/components/ui/Field";
import { useSession } from "@/hooks/useSession";
import { createOrder, initiatePayment } from "@/lib/data";
import { ApiError } from "@/lib/http";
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

/** SSLCOMMERZ accepts transactions of 10.00 – 500000.00 BDT only (official v4 documentation); the server enforces the same range. */
const PAYMENT_MIN_BDT = 10;
const PAYMENT_MAX_BDT = 500000;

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
  const router = useRouter();
  const status = deriveBatchStatus(batch);
  const available = Math.max(0, batch.availableKg ?? batch.totalKg - batch.soldKg);
  const [busy, setBusy] = useState<null | "order" | "payment">(null);
  const [saved, setSaved] = useState<{ id: string; message: string } | null>(null);
  // One idempotency key per form instance: a double click, refresh-and-resubmit or network retry returns the SAME order.
  const requestKey = useRef<string | null>(null);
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
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const err: Record<string, string> = {};
    if (!Number.isInteger(qty) || qty < 1) err.qty = "Enter a whole number of kilograms.";
    else if (qty < batch.minOrderKg) err.qty = `The minimum order is ${batch.minOrderKg} kg.`;
    else if (qty > available) err.qty = `Only ${available} kg are still available.`;
    else { const total = qty * batch.pricePerKg + batch.deliveryCharge; if (total < PAYMENT_MIN_BDT || total > PAYMENT_MAX_BDT) err.qty = `The order total must be between ৳${PAYMENT_MIN_BDT} and ৳${PAYMENT_MAX_BDT.toLocaleString("en-US")} (payment gateway limits); this order is ৳${total}.`; }
    if (!/^01[3-9][\d-]{8,10}$/.test(phone.replace(/\s/g, ""))) err.phone = "Enter a valid Bangladeshi mobile number, e.g. 01700-000000.";
    if (!district) err.district = "Select a delivery district.";
    if (address.trim().length < 8) err.address = "Enter the full delivery address (at least 8 characters).";
    setErrors(err);
    if (Object.keys(err).length) { toast.error("Please fix the highlighted fields."); return; }
    setBusy("order"); setSaved(null);
    let orderId: string;
    try {
      const order = await createOrder({ batchId: batch.id, quantityKg: qty, deliveryAddress: address.trim(), deliveryDistrict: district, contactName: user.name, contactPhone: phone.replace(/\s/g, ""), requestKey: (requestKey.current ??= `r${Date.now().toString(36)}${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`) });
      orderId = order.id;
    } catch (ex) {
      setBusy(null);
      if (ex instanceof ApiError) {
        const fe = ex.fieldErrors;
        if (fe.quantityKg) setErrors({ qty: fe.quantityKg });
        toast.error(ex.message);
        if (ex.status === 409) router.refresh();
      } else toast.error("Could not place the order. Please try again.");
      return;
    }
    // The order now exists (pending, unpaid). The amount shown to the gateway is read from the database, never from this page.
    setBusy("payment");
    try {
      const pay = await initiatePayment(orderId);
      window.location.assign(pay.gatewayUrl);
    } catch (ex) {
      setBusy(null);
      setSaved({ id: orderId, message: ex instanceof ApiError ? ex.message : "The payment could not be started." });
    }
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
      {saved && (
        <div role="alert" className="rounded-xl border border-amber/40 bg-amber/10 p-4 text-sm">
          <p className="font-bold text-ink">Your order is saved — payment has not started.</p>
          <p className="mt-1 text-muted">{saved.message}</p>
          <Link href="/dashboard/user/orders" className={buttonStyles("secondary", "sm", "mt-3")}>Open My Orders to pay later</Link>
        </div>
      )}
      <Button type="submit" size="lg" className="w-full" loading={busy !== null} disabled={busy !== null}>{busy === "order" ? "Placing order…" : busy === "payment" ? "Opening secure payment…" : "Continue to payment"}</Button>
      <p className="text-meta text-center text-muted">The server confirms availability and calculates the final amount. Payment is processed by SSLCommerz (sandbox).</p>
    </form>
  );
}
