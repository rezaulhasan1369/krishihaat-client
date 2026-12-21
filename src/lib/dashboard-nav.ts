import { Boxes, ClipboardList, CreditCard, LayoutDashboard, Leaf, PackagePlus, Receipt, UserCog, Users, UserRound, type LucideIcon } from "lucide-react";
import type { Role } from "@/types/domain";

export interface NavItem { href: string; label: string; icon: LucideIcon; exact?: boolean }

export const dashboardNav: Record<Role, NavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/user/orders", label: "My Orders", icon: ClipboardList },
    { href: "/dashboard/user/payments", label: "Payment History", icon: CreditCard },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/operator/add-batch", label: "Add Batch", icon: PackagePlus },
    { href: "/dashboard/operator/my-batches", label: "My Batches", icon: Boxes },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/crops", label: "Manage Crops", icon: Leaf },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/batches", label: "All Batches", icon: Boxes },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/dashboard/profile", label: "Profile", icon: UserCog },
  ],
};

/** Which role a /dashboard/* path requires (profile is open to all signed-in roles). */
export function requiredRole(pathname: string): Role | null {
  if (pathname.startsWith("/dashboard/user")) return "user";
  if (pathname.startsWith("/dashboard/operator")) return "operator";
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  return null;
}
