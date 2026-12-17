import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

/** Split layout: form on one side, editorial photograph on the other (hidden on small screens). */
export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="grid min-h-[calc(100dvh-2.5rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-8 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between"><Logo /><Link href="/" className="text-sm font-semibold text-forest hover:underline">← Back to site</Link></div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-h1 text-forest-deep">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-sm text-muted">{footer}</p>
        </div>
      </div>
      <aside className="relative hidden lg:block" aria-hidden>
        <Image src="/images/farmer-harvest.webp" alt="" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest-deep/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-ivory">
          <p className="font-display text-4xl leading-tight">Rooted in trust.<br />Grown for you.</p>
          <p className="mt-3 max-w-sm text-ivory/80">Direct harvest pre-orders from verified farmer groups across Bangladesh.</p>
        </div>
      </aside>
    </div>
  );
}

export function PreviewAuthNotice() {
  return (
    <p role="status" className="rounded-xl border border-info/25 bg-info-soft px-4 py-3 text-sm text-info">
      <strong>Authentication is not connected yet.</strong> This form is a UI preview — nothing was sent or stored. Please do not enter real passwords.
    </p>
  );
}
