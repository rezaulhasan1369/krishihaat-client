import { Skeleton } from "@/components/ui/Skeleton";

/** Shown while a batch and its availability are fetched (G-13). */
export default function Loading() {
  return (
    <div className="container-page py-8 sm:py-12" aria-busy="true">
      <Skeleton className="mb-6 h-4 w-64" />
      <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
        <div className="space-y-5"><Skeleton className="aspect-[16/10] rounded-[1.5rem]" /><Skeleton className="h-6 w-48" /><Skeleton className="h-12 w-3/4" /><Skeleton className="h-24 w-full" /><div className="grid gap-3 sm:grid-cols-3"><Skeleton className="h-20" /><Skeleton className="h-20" /><Skeleton className="h-20" /></div></div>
        <Skeleton className="h-[34rem] rounded-[var(--radius-card)]" />
      </div>
    </div>
  );
}
