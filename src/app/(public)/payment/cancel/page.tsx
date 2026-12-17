import type { Metadata } from "next";
import { LinkButton } from "@/components/ui/Button";
import { PaymentResult } from "@/features/payments/PaymentResult";
import { PREVIEW_ENABLED } from "@/lib/preview";

export const metadata: Metadata = { title: "Payment cancelled" };

export default function PaymentCancel() {
  return (
    <PaymentResult preview={PREVIEW_ENABLED} tone="cancel" title="Payment cancelled" actions={<><LinkButton href="/batches">Return to harvests</LinkButton><LinkButton href="/dashboard/user/orders" variant="secondary">My Orders</LinkButton></>}>
      <p>You left the payment page before finishing, so this order was not confirmed. Your batch quantity is not reserved until a payment is validated.</p>
    </PaymentResult>
  );
}
