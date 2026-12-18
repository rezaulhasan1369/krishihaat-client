import { Badge, StatusBadge } from "@/components/ui/Badge";
import { gatewayStatusMeta } from "@/lib/status";
import type { Payment } from "@/types/domain";

/** One consistent, truthful description of a payment record: gateway result + origin + allocation + refund. */
export function PaymentBadges({ p }: { p: Payment }) {
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <StatusBadge meta={gatewayStatusMeta[p.status]} />
      {p.synthetic ? <Badge tone="neutral">Demo data</Badge> : p.source === "sandbox" ? <Badge tone="info">Sandbox</Badge> : <Badge tone="success">Live</Badge>}
      {p.status === "VALID" && p.allocation === "duplicate" && <Badge tone="amber">Duplicate – reconcile</Badge>}
      {p.status === "VALID" && p.allocation === "unallocated" && <Badge tone="amber">Not applied to order</Badge>}
      {p.refundStatus === "pending" && <Badge tone="amber">Refund pending</Badge>}
      {p.refundStatus === "refunded" && <Badge tone="info">Refunded</Badge>}
    </span>
  );
}
