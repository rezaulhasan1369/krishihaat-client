"use client";

import type { ReactNode } from "react";
import { ErrorState } from "@/components/ui/States";
import { StatSkeletons, TableSkeleton } from "@/components/ui/Skeleton";

type State<T> = { status: "loading" } | { status: "ok"; data: T } | { status: "error"; message: string };

/** Renders skeleton / error(+retry) / content for an async dashboard view. */
export function Loadable<T>({ state, retry, children, stats = true }: { state: State<T>; retry: () => void; children: (data: T) => ReactNode; stats?: boolean }) {
  if (state.status === "loading") return <div className="space-y-6" aria-busy="true">{stats && <StatSkeletons />}<TableSkeleton rows={4} /></div>;
  if (state.status === "error") return <ErrorState message={state.message} onRetry={retry} />;
  return <>{children(state.data)}</>;
}
