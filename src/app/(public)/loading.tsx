import { CardSkeleton, Skeleton } from "@/components/ui/Skeleton";

/** Shown while the home page fetches the latest harvests (G-13). */
export default function Loading() {
  return (
    <div aria-busy="true">
      <div className="container-page grid gap-10 pb-16 pt-14 lg:grid-cols-[1.05fr_1fr]">
        <div className="space-y-5"><Skeleton className="h-8 w-56 rounded-full" /><Skeleton className="h-14 w-4/5" /><Skeleton className="h-14 w-2/3" /><Skeleton className="h-24 w-full" /><div className="flex gap-3"><Skeleton className="h-13 w-44 rounded-full" /><Skeleton className="h-13 w-44 rounded-full" /></div></div>
        <Skeleton className="aspect-[4/3.4] rounded-[2rem]" />
      </div>
      <div className="container-page pt-12"><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}</div></div>
    </div>
  );
}
