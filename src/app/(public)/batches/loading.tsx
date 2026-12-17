import { CardSkeleton, Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="container-page py-10 sm:py-14" aria-busy="true">
      <Skeleton className="h-4 w-24" /><Skeleton className="mt-3 h-12 w-72" /><Skeleton className="mt-8 h-24 w-full rounded-2xl" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}</div>
    </div>
  );
}
