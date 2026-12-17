import type { Metadata } from "next";
import { LinkButton } from "@/components/ui/Button";
import { PaymentResult } from "@/features/payments/PaymentResult";
import { batchById, orders, payments } from "@/fixtures";
import { formatBDT } from "@/lib/format";
import { PREVIEW_ENABLED } from "@/lib/preview";

export const metadata: Metadata = { title: "Payment result" };

/**
 * IMPORTANT: this page never treats the URL as proof of payment. Integration must look up the
 * transaction on the server (validated against the gateway) before showing any confirmation.
 * Preview mode renders SYNTHETIC examples only: /payment/success (confirmed) and ?state=refund.
 */
export default async function PaymentSuccess({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  if (!PREVIEW_ENABLED) {
    return (
      <PaymentResult tone="pending" title="Checking your payment" actions={<><LinkButton href="/dashboard/user/orders">My Orders</LinkButton><LinkButton href="/batches" variant="secondary">Browse Harvests</LinkButton></>}>
        <p>We confirm every payment with the gateway before marking an order as paid. Payment verification is not connected yet, so no confirmation can be shown here.</p>
      </PaymentResult>
    );
  }
  const order = orders[0];
  const batch = batchById(order.batchId)!;
  const pay = payments.find((p) => p.orderId === order.id)!;
  const refund = state === "refund";
  const details: [string, React.ReactNode][] = [["Batch", batch.title], ["Quantity", `${order.quantityKg} kg`], ["Total amount", formatBDT(order.amount)], ["Transaction ID", pay.transactionId]];
  return refund ? (
    <PaymentResult preview tone="refund" title="Payment received — refund pending" details={details} actions={<><LinkButton href="/dashboard/user/orders">My Orders</LinkButton><LinkButton href="/batches" variant="secondary">Browse Harvests</LinkButton></>}>
      <p>Your payment was validated, but the remaining quantity in this batch ran out before your order could be confirmed. Your order is marked <strong>Refund Pending</strong>.</p>
    </PaymentResult>
  ) : (
    <PaymentResult preview tone="success" title="Payment confirmed" details={details} actions={<><LinkButton href="/dashboard/user/orders">My Orders</LinkButton><LinkButton href="/batches" variant="secondary">Keep browsing</LinkButton></>}>
      <p>Thank you. Your pre-order is confirmed and the farmer group will harvest and dispatch it on the planned date.</p>
    </PaymentResult>
  );
}
