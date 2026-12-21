import Image from "next/image";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";

export function Avatar({ name, photo, className }: { name: string; photo?: string; className?: string }) {
  return photo ? (
    <Image src={photo} alt="" width={64} height={64} className={cn("h-9 w-9 rounded-full object-cover", className)} />
  ) : (
    <span aria-hidden className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sage-soft text-xs font-extrabold text-forest", className)}>{initials(name)}</span>
  );
}
