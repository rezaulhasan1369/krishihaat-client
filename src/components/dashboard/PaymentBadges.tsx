"use client";

import { Badge, StatusBadge } from "@/components/ui/Badge";
import { gatewayStatusMeta } from "@/lib/status";
import type { Payment } from "@/types/domain";
import { useT } from "@/providers/PrefsProvider";

/** One consistent, truthful description of a payment record: gateway result + origin + allocation + refund. */
export function PaymentBadges({ p }: { p: Payment }) {
  const t = useT();
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <StatusBadge meta={gatewayStatusMeta[p.status]} />
      {p.synthetic ? <Badge tone="neutral">{t("Demo data")}</Badge> : p.source === "sandbox" ? <Badge tone="info">{t("Sandbox")}</Badge> : <Badge tone="success">{t("Live")}</Badge>}
      {p.status === "VALID" && p.allocation === "duplicate" && <Badge tone="amber">{t("Duplicate – reconcile")}</Badge>}
      {p.status === "VALID" && p.allocation === "unallocated" && <Badge tone="amber">{t("Not applied to order")}</Badge>}
      {p.status === "VALID" && p.allocation === "held" && <Badge tone="amber">{t("Held – risk review")}</Badge>}
      {p.refundStatus === "pending" && <Badge tone="amber">{t("Refund required")}</Badge>}
      {p.refundStatus === "recorded" && <Badge tone="amber">{t("Refund recorded manually – not gateway-verified")}</Badge>}
      {p.refundStatus === "refunded" && <Badge tone="info">{t("Gateway-verified refund")}</Badge>}
    </span>
  );
}
