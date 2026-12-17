import type { Metadata } from "next";
import { LinkButton } from "@/components/ui/Button";
import { PaymentResult } from "@/features/payments/PaymentResult";
import { PREVIEW_ENABLED } from "@/lib/preview";

export const metadata: Metadata = { title: "Payment failed" };

export default function PaymentFail() {
  return (
    <PaymentResult preview={PREVIEW_ENABLED} tone="fail" title="Payment was not completed" actions={<><LinkButton href="/batches">Return to harvests</LinkButton><LinkButton href="/dashboard/user/orders" variant="secondary">My Orders</LinkButton></>}>
      <p>The payment gateway reported that the payment did not go through, so your order was not confirmed. You can go back to the batch and try again.</p>
      <p className="mt-3 text-sm">If you see a charge on your account, contact support with your transaction ID: <strong className="text-ink">support@krishihaat.example</strong> (demo address).</p>
    </PaymentResult>
  );
}
