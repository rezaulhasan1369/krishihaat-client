import type { Batch, BatchDisplayStatus, GatewayStatus, OrderStatus, PaymentState } from "@/types/domain";
import { dayKey } from "./format";

export type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "amber";
export interface StatusMeta { label: string; tone: Tone }

/** Sold Out / Harvest Closed are DERIVED UI states, not database enum values. */
export function deriveBatchStatus(b: Pick<Batch, "status" | "soldKg" | "totalKg" | "harvestDate"> & { displayStatus?: BatchDisplayStatus }): BatchDisplayStatus {
  if (b.displayStatus) return b.displayStatus; // the API computes this authoritatively
  if (b.status !== "open") return b.status;
  if (b.soldKg >= b.totalKg) return "sold_out";
  if (dayKey(b.harvestDate) < dayKey(new Date())) return "harvest_closed";
  return "open";
}

export const batchStatusMeta: Record<BatchDisplayStatus, StatusMeta> = {
  open: { label: "Open", tone: "success" },
  sold_out: { label: "Sold Out", tone: "neutral" },
  dispatched: { label: "Dispatched", tone: "info" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
  harvest_closed: { label: "Harvest Closed", tone: "amber" },
};
export const orderStatusMeta: Record<OrderStatus, StatusMeta> = {
  pending: { label: "Pending", tone: "warning" },
  confirmed: { label: "Confirmed", tone: "success" },
  dispatched: { label: "Dispatched", tone: "info" },
  delivered: { label: "Delivered", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "danger" },
};
export const paymentStateMeta: Record<PaymentState, StatusMeta> = {
  unpaid: { label: "Unpaid", tone: "neutral" },
  paid: { label: "Paid", tone: "success" },
  refund_pending: { label: "Refund Pending", tone: "amber" },
  refunded: { label: "Refunded", tone: "info" },
};
export const gatewayStatusMeta: Record<GatewayStatus, StatusMeta> = {
  VALID: { label: "VALID", tone: "success" },
  FAILED: { label: "FAILED", tone: "danger" },
  CANCELLED: { label: "CANCELLED", tone: "warning" },
};
export const operatorStatusMeta = {
  verified: { label: "Verified", tone: "success" },
  awaiting: { label: "Awaiting Verification", tone: "warning" },
} as const satisfies Record<string, StatusMeta>;
export const cropStatusMeta = {
  active: { label: "Active", tone: "success" },
  inactive: { label: "Inactive", tone: "neutral" },
} as const satisfies Record<string, StatusMeta>;
