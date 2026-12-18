/** Shared domain types, aligned with the assignment's five collections (users, crops, batches, orders, payments). */
export type Role = "user" | "operator" | "admin";
export type CropCategory = "Fruit" | "Vegetable" | "Rice & Grain" | "Fish" | "Honey & Dairy" | "Spice";
export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";
/** Derived UI-only states (NOT database enum values). */
export type BatchDisplayStatus = BatchStatus | "sold_out" | "harvest_closed";
export type OrderStatus = "pending" | "confirmed" | "dispatched" | "delivered" | "failed" | "cancelled";
export type PaymentState = "unpaid" | "paid" | "refund_pending" | "refunded";
export type GatewayStatus = "VALID" | "FAILED" | "CANCELLED";
/**
 * none      - nothing to refund
 * pending   - a refund is REQUIRED (not yet done)
 * recorded  - an admin typed a refund reference; this is NOT gateway evidence
 * refunded  - the payment gateway itself confirmed the refund
 */
export type RefundStatus = "none" | "pending" | "recorded" | "refunded";
export type RefundEvidence = "none" | "manual" | "gateway";
/** synthetic = seeded demonstration record; sandbox = SSLCommerz sandbox (no real money); live = real money (never enabled here). */
export type PaymentSource = "synthetic" | "sandbox" | "live";
/** held = captured but flagged by the gateway risk engine; no stock/order change until an admin decides. */
export type Allocation = "none" | "allocated" | "duplicate" | "unallocated" | "held";
/** Verified, buyer-facing classification returned by GET /payments/verify/:transactionId. */
export type ResultState = "confirmed" | "duplicate_capture" | "refund_pending" | "refunded" | "failed" | "cancelled" | "verifying" | "under_review";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone: string;
  district: string;
  address: string;
  photo?: string;
  farmName?: string;
  verified?: boolean; // operators only
  status?: "active" | "suspended";
  joinedAt: string;
}

export interface Crop {
  id: string;
  name: string;
  category: CropCategory;
  image: string;
  season: string;
  description: string;
  active: boolean;
  inUse: boolean;
}

export interface Batch {
  id: string;
  title: string;
  cropId: string;
  cropName: string;
  category: CropCategory;
  image: string;
  description: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  soldKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorId: string;
  operatorName: string;
  farmName: string;
  operatorVerified: boolean;
  createdAt: string;
  /** Computed by the API (authoritative): remaining inventory and the derived display status. */
  availableKg?: number;
  displayStatus?: BatchDisplayStatus;
}

export interface Order {
  id: string;
  batchTitle?: string;
  unitPrice?: number;
  deliveryCharge?: number;
  batchId: string;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  deliveryDistrict: string;
  deliveryAddress: string;
  quantityKg: number;
  amount: number;
  status: OrderStatus;
  paymentState: PaymentState;
  createdAt: string;
}

export interface Payment {
  id: string;
  transactionId: string;
  orderId: string;
  buyerName: string;
  operatorName: string;
  cropName: string;
  batchTitle: string;
  amount: number;
  method: string;
  currency?: string;
  status: GatewayStatus;
  refundStatus: RefundStatus;
  refundEvidence?: RefundEvidence;
  riskLevel?: string;
  source: PaymentSource;
  allocation: Allocation;
  synthetic: boolean;
  reason?: string;
  refundRef?: string;
  paidAt: string;
}
