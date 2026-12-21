"use client";

import Link from "next/link";
import { InvoiceButton } from "./InvoiceButton";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { LinkButton } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSession } from "@/hooks/useSession";
import { verifyPayment, type VerifiedResult } from "@/lib/data";
import { formatBDT } from "@/lib/format";
import { ApiError } from "@/lib/http";
import type { ResultState } from "@/types/domain";
import { PaymentResult } from "./PaymentResult";

type View = { kind: "loading" } | { kind: "none" } | { kind: "missing" } | { kind: "error"; message: string } | { kind: "ok"; r: VerifiedResult };
const POLL_MS = 3000, MAX_POLLS = 8;

/**
 * Shows ONLY what the backend has verified with the gateway. The URL (/payment/success, ?tran=...) is a hint for which page to open,
 * never evidence: a hand-typed success URL, or a tran id the buyer does not own, can never display a confirmed payment.
 */
export function PaymentOutcome({ pathHint }: { pathHint: "success" | "fail" | "cancel" }) {
  const sp = useSearchParams();
  const tran = (sp.get("tran") ?? "").slice(0, 60);
  const { user, status } = useSession();
  const router = useRouter();
  const [view, setView] = useState<View>({ kind: "loading" });
  const [polls, setPolls] = useState(0);

  useEffect(() => { if (status === "anonymous") router.replace(`/login?next=${encodeURIComponent(`/payment/${pathHint}?tran=${tran}`)}`); }, [status, router, pathHint, tran]);

  useEffect(() => {
    if (!user) return;
    if (!tran) { Promise.resolve().then(() => setView({ kind: "none" })); return; }
    const ctl = new AbortController();
    verifyPayment(tran, ctl.signal).then(
      (r) => { if (!ctl.signal.aborted) setView({ kind: "ok", r }); },
      (e: unknown) => {
        if (ctl.signal.aborted) return;
        if (e instanceof ApiError && e.status === 404) setView({ kind: "missing" });
        else setView({ kind: "error", message: e instanceof Error ? e.message : "Verification failed." });
      },
    );
    return () => ctl.abort();
  }, [user, tran, polls]);

  // While the gateway has not yet confirmed anything, keep asking the server (which re-checks with the gateway).
  const verifying = view.kind === "ok" && view.r.state === "verifying" && polls < MAX_POLLS;
  useEffect(() => {
    if (!verifying) return;
    const t = setTimeout(() => setPolls((n) => n + 1), POLL_MS);
    return () => clearTimeout(t);
  }, [verifying, polls]);

  const orders = <LinkButton href="/dashboard/user/orders">My Orders</LinkButton>;
  const browse = <LinkButton href="/batches" variant="secondary">Browse Harvests</LinkButton>;
  const history = <LinkButton href="/dashboard/user/payments" variant="secondary">Payment history</LinkButton>;

  if (status === "loading" || view.kind === "loading" || !user) {
    return <div className="container-page grid place-items-center py-20" aria-busy="true"><div className="w-full max-w-xl space-y-4"><Skeleton className="mx-auto h-20 w-20 rounded-full" /><Skeleton className="h-8 w-2/3" /><Skeleton className="h-32 w-full" /></div></div>;
  }
  if (view.kind === "none") return <PaymentResult tone="pending" title="No payment to show" actions={<>{orders}{browse}</>}><p>This page needs a payment reference. Open it from your payment history or after paying for a pre-order. Nothing is confirmed by visiting this address.</p></PaymentResult>;
  if (view.kind === "missing") return <PaymentResult tone="fail" title="Transaction not found" actions={<>{orders}{browse}</>}><p>We could not find a payment with this reference on your account. If you paid, check <Link className="font-semibold underline" href="/dashboard/user/payments">your payment history</Link>.</p></PaymentResult>;
  if (view.kind === "error") return <PaymentResult tone="pending" title="We couldn’t verify this payment yet" actions={<>{orders}{history}</>}><p>{view.message} Your order status in My Orders always shows the verified result.</p></PaymentResult>;

  const { r } = view;
  const details: [string, React.ReactNode][] = [["Transaction ID", r.payment.transactionId], ["Amount", formatBDT(r.payment.amount)], ...(r.order ? [["Batch", r.order.batchTitle] as [string, React.ReactNode], ["Quantity", `${r.order.quantityKg} kg`] as [string, React.ReactNode]] : []), ["Mode", r.payment.source === "sandbox" ? "SSLCommerz sandbox (test money)" : r.payment.source]];
  const S: Record<ResultState, { tone: "success" | "refund" | "fail" | "cancel" | "pending"; title: string; body: React.ReactNode }> = {
    confirmed: { tone: "success", title: "Payment confirmed", body: <p>The gateway verified your payment and your pre-order is confirmed. The farmer group will harvest and dispatch it on the planned date.</p> },
    duplicate_capture: { tone: "refund", title: "Duplicate payment detected", body: <p>This transaction was captured after your order had already been paid by another attempt. Your order is <strong>not</strong> affected; this extra payment is marked <strong>refund required</strong> and will be reconciled with the gateway.</p> },
    refund_pending: { tone: "refund", title: "Payment received — refund pending", body: <p>Your payment was verified, but the order could not be confirmed ({reasonText(r.payment.reason)}). It is marked <strong>refund required</strong>. A refund is only shown as complete once the payment gateway has confirmed it.</p> },
    refunded: { tone: "pending", title: "Payment refunded", body: <p>The payment gateway has confirmed a refund for this payment{r.payment.refundRef ? <> (reference <strong>{r.payment.refundRef}</strong>)</> : null}.</p> },
    under_review: { tone: "pending", title: "Payment received — under review", body: <p>The gateway flagged this payment for a manual risk review. Your money was received but your order is <strong>not confirmed yet</strong> and no stock is reserved. An administrator will either confirm the order or arrange a refund; check My Orders for the outcome.</p> },
    failed: { tone: "fail", title: "Payment was not completed", body: <p>The gateway reported that this payment did not go through, so nothing was charged for it and your order was not confirmed. You can try again from My Orders.</p> },
    cancelled: { tone: "cancel", title: "Payment cancelled", body: <p>You cancelled this payment at the gateway. Your order is still saved and can be paid from My Orders.</p> },
    verifying: { tone: "pending", title: polls >= MAX_POLLS ? "Still waiting for the gateway" : "Verifying your payment…", body: <p>{r.reconcile === "unreachable" ? "We could not reach the payment gateway to confirm this payment just now. This is not a failure — we will keep checking, and My Orders always shows the verified result. " : null}{polls >= MAX_POLLS ? "The gateway has not confirmed this payment yet. Refresh this page in a few minutes or check My Orders — nothing is marked paid until the gateway verifies it." : "We are confirming this payment with the gateway. This usually takes a few seconds."}</p> },
  };
  const s = S[r.state];
  return <PaymentResult tone={s.tone} title={s.title} details={details} actions={<>{r.state === "confirmed" && r.order ? <InvoiceButton orderId={r.order.id} variant="amber" size="md" /> : null}{orders}{r.state === "failed" || r.state === "cancelled" ? browse : history}</>}>{s.body}</PaymentResult>;
}

function reasonText(reason?: string) {
  switch (reason) {
    case "INVENTORY_UNAVAILABLE": return "the remaining quantity ran out";
    case "BATCH_UNAVAILABLE": return "the batch is no longer open";
    case "HARVEST_CLOSED": return "the harvest date passed";
    case "OPERATOR_INELIGIBLE": return "the farmer group is no longer active";
    case "AMOUNT_MISMATCH": return "the paid amount did not match the order";
    case "ORDER_NOT_PAYABLE": return "the order was no longer payable";
    default: return "it was no longer eligible";
  }
}
