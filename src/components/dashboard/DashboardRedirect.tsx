"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSession } from "@/hooks/useSession";
import { dashboardHome } from "@/lib/nav";

export function DashboardRedirect() {
  const { user } = useSession();
  const router = useRouter();
  useEffect(() => { if (user) router.replace(dashboardHome[user.role]); }, [user, router]);
  return <Skeleton className="h-40 w-full" />;
}
