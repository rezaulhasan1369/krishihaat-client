import type { Role } from "@/types/domain";

export const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai-assistant", label: "AI Assistant" },
  { href: "/about", label: "About" },
] as const;

export const dashboardHome: Record<Role, string> = { user: "/dashboard/user", operator: "/dashboard/operator", admin: "/dashboard/admin" };
export const roleLabel: Record<Role, string> = { user: "Buyer", operator: "Operator", admin: "Admin" };
