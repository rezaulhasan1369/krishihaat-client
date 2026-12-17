import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export function DashboardHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-end">
      <div><h1 className="text-h1 !text-[clamp(1.6rem,3vw,2.25rem)] text-forest-deep">{title}</h1>{description && <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p>}</div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Thumbnail + title cell used by every batch/order/crop table. */
export function ThumbCell({ image, title, sub, href }: { image: string; title: string; sub?: string; href?: string }) {
  const body = <span className="block min-w-0"><span className="block truncate font-bold text-forest-deep">{title}</span>{sub && <span className="text-meta block truncate font-normal text-muted">{sub}</span>}</span>;
  return (
    <span className="flex min-w-0 items-center gap-3">
      <Image src={image} alt="" width={96} height={96} className="h-12 w-12 shrink-0 rounded-lg object-cover" />
      {href ? <Link href={href} className="min-w-0 hover:underline">{body}</Link> : body}
    </span>
  );
}

export const Toolbar = ({ children }: { children: ReactNode }) => <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">{children}</div>;

export function PreviewNote({ children }: { children: ReactNode }) {
  return <p className="mt-6 rounded-xl border border-amber/40 bg-amber-soft px-4 py-3 text-xs font-medium text-amber-ink">{children}</p>;
}
