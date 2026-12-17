import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return <div className="container-page py-16" role="status" aria-label="Loading page"><Skeleton className="h-10 w-1/2" /><Skeleton className="mt-6 h-64 w-full rounded-2xl" /></div>;
}
