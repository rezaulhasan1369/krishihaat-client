/** Shared domain types, aligned with the assignment's five collections (users, crops, batches, orders, payments). */
export type Role = "user" | "operator" | "admin";
export type CropCategory = "Fruit" | "Vegetable" | "Rice & Grain" | "Fish" | "Honey & Dairy" | "Spice";
export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";
/** Derived UI-only states (NOT database enum values). */
export type BatchDisplayStatus = BatchStatus | "sold_out" | "harvest_closed";
export type OrderStatus = "pending" | "confirmed" | "dispatched" | "delivered" | "failed" | "cancelled";
export type PaymentState = "unpaid" | "paid" | "refund_pending";
export type GatewayStatus = "VALID" | "FAILED" | "CANCELLED";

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
}

export interface Order {
  id: string;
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
  status: GatewayStatus;
  paidAt: string;
}
