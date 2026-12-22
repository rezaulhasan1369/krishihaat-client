"use client";

import Link from "next/link";
import { InvoiceButton } from "./InvoiceButton";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { LinkButton } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSession } from "@/hooks/useSession";
import { verifyPayment, type VerifiedResult } from "@/lib/data";
import { ApiError } from "@/lib/http";
import { useFormat, useT, useTl } from "@/providers/PrefsProvider";
import type { Translate } from "@/lib/i18n/core";
import type { ResultState } from "@/types/domain";
import { PaymentResult } from "./PaymentResult";

type View = { kind: "loading" } | { kind: "none" } | { kind: "missing" } | { kind: "error"; message: string } | { kind: "ok"; r: VerifiedResult };
const POLL_MS = 3000, MAX_POLLS = 8;

/**
 * Shows ONLY what the backend has verified with the gateway. The URL (/payment/success, ?tran=...) is a hint for which page to open,
 * never evidence: a hand-typed success URL, or a tran id the buyer does not own, can never display a confirmed payment.
 */
export function PaymentOutcome({ pathHint }: { pathHint: "success" | "fail" | "cancel" }) {
  const t = useT();
  const tl = useTl();
  const f = useFormat();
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
    const timer = setTimeout(() => setPolls((n) => n + 1), POLL_MS);
    return () => clearTimeout(timer);
  }, [verifying, polls]);

  const orders = <LinkButton href="/dashboard/user/orders">{t("My Orders")}</LinkButton>;
  const browse = <LinkButton href="/batches" variant="secondary">{t("Browse Harvests")}</LinkButton>;
  const history = <LinkButton href="/dashboard/user/payments" variant="secondary">{t("Payment history")}</LinkButton>;

  if (status === "loading" || view.kind === "loading" || !user) {
    return <div className="container-page grid place-items-center py-20" aria-busy="true"><div className="w-full max-w-xl space-y-4"><Skeleton className="mx-auto h-20 w-20 rounded-full" /><Skeleton className="h-8 w-2/3" /><Skeleton className="h-32 w-full" /></div></div>;
  }
  if (view.kind === "none") return <PaymentResult tone="pending" title={t("No payment to show")} actions={<>{orders}{browse}</>}><p>{t("This page needs a payment reference. Open it from your payment history or after paying for a pre-order. Nothing is confirmed by visiting this address.")}</p></PaymentResult>;
  if (view.kind === "missing") return <PaymentResult tone="fail" title={t("Transaction not found")} actions={<>{orders}{browse}</>}><p>{t("We could not find a payment with this reference on your account. If you paid, check your payment history.")} <Link className="font-semibold underline" href="/dashboard/user/payments">{t("Payment history")}</Link></p></PaymentResult>;
  if (view.kind === "error") return <PaymentResult tone="pending" title={t("We couldn’t verify this payment yet")} actions={<>{orders}{history}</>}><p>{tl(view.message)} {t("Your order status in My Orders always shows the verified result.")}</p></PaymentResult>;

  const { r } = view;
  const details: [string, React.ReactNode][] = [[t("Transaction ID"), r.payment.transactionId], [t("Amount"), f.bdt(r.payment.amount)], ...(r.order ? [[t("Batch"), r.order.batchTitle] as [string, React.ReactNode], [t("Quantity"), f.kg(r.order.quantityKg)] as [string, React.ReactNode]] : []), [t("Mode"), r.payment.source === "sandbox" ? t("SSLCommerz sandbox (test money)") : r.payment.source]];
  const S: Record<ResultState, { tone: "success" | "refund" | "fail" | "cancel" | "pending"; title: string; body: React.ReactNode }> = {
    confirmed: { tone: "success", title: t("Payment confirmed"), body: <p>{t("The gateway verified your payment and your pre-order is confirmed. The farmer group will harvest and dispatch it on the planned date.")}</p> },
    duplicate_capture: { tone: "refund", title: t("Duplicate payment detected"), body: <p>{t("This transaction was captured after your order had already been paid by another attempt. Your order is not affected; this extra payment is marked refund required and will be reconciled with the gateway.")}</p> },
    refund_pending: { tone: "refund", title: t("Payment received — refund pending"), body: <p>{t("Your payment was verified, but the order could not be confirmed ({reason}). It is marked refund required. A refund is only shown as complete once the payment gateway has confirmed it.", { reason: reasonText(r.payment.reason, t) })}</p> },
    refunded: { tone: "pending", title: t("Payment refunded"), body: <p>{t("The payment gateway has confirmed a refund for this payment.")}{r.payment.refundRef ? <> {t("Reference")}: <strong>{r.payment.refundRef}</strong></> : null}</p> },
    under_review: { tone: "pending", title: t("Payment received — under review"), body: <p>{t("The gateway flagged this payment for a manual risk review. Your money was received but your order is not confirmed yet and no stock is reserved. An administrator will either confirm the order or arrange a refund; check My Orders for the outcome.")}</p> },
    failed: { tone: "fail", title: t("Payment was not completed"), body: <p>{t("The gateway reported that this payment did not go through, so nothing was charged for it and your order was not confirmed. You can try again from My Orders.")}</p> },
    cancelled: { tone: "cancel", title: t("Payment cancelled"), body: <p>{t("You cancelled this payment at the gateway. Your order is still saved and can be paid from My Orders.")}</p> },
    verifying: { tone: "pending", title: polls >= MAX_POLLS ? t("Still waiting for the gateway") : t("Verifying your payment…"), body: <p>{r.reconcile === "unreachable" ? t("We could not reach the payment gateway to confirm this payment just now. This is not a failure — we will keep checking, and My Orders always shows the verified result.") + " " : null}{polls >= MAX_POLLS ? t("The gateway has not confirmed this payment yet. Refresh this page in a few minutes or check My Orders — nothing is marked paid until the gateway verifies it.") : t("We are confirming this payment with the gateway. This usually takes a few seconds.")}</p> },
  };
  const s = S[r.state];
  return <PaymentResult tone={s.tone} title={s.title} details={details} actions={<>{r.state === "confirmed" && r.order ? <InvoiceButton orderId={r.order.id} variant="amber" size="md" /> : null}{orders}{r.state === "failed" || r.state === "cancelled" ? browse : history}</>}>{s.body}</PaymentResult>;
}

function reasonText(reason: string | undefined, t: Translate) {
  switch (reason) {
    case "INVENTORY_UNAVAILABLE": return t("the remaining quantity ran out");
    case "BATCH_UNAVAILABLE": return t("the batch is no longer open");
    case "HARVEST_CLOSED": return t("the harvest date passed");
    case "OPERATOR_INELIGIBLE": return t("the farmer group is no longer active");
    case "AMOUNT_MISMATCH": return t("the paid amount did not match the order");
    case "ORDER_NOT_PAYABLE": return t("the order was no longer payable");
    default: return t("it was no longer eligible");
  }
}
