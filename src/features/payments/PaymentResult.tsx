import { CheckCircle2, CircleSlash, Hourglass, Info, XCircle } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  success: { icon: CheckCircle2, ring: "bg-success-soft text-success" },
  refund: { icon: Hourglass, ring: "bg-amber-soft text-amber-ink" },
  fail: { icon: XCircle, ring: "bg-danger-soft text-danger" },
  cancel: { icon: CircleSlash, ring: "bg-warning-soft text-warning" },
  pending: { icon: Info, ring: "bg-info-soft text-info" },
} as const;

export function PaymentResult({ tone, title, children, details, actions, preview }: { tone: keyof typeof tones; title: string; children: ReactNode; details?: [string, ReactNode][]; actions: ReactNode; preview?: boolean }) {
  const { icon: Icon, ring } = tones[tone];
  return (
    <div className="container-page grid place-items-center py-14 sm:py-20">
      <div className="w-full max-w-xl rounded-[1.5rem] border border-line bg-white p-6 text-center shadow-card sm:p-10">
        <div className={cn("mx-auto grid h-20 w-20 place-items-center rounded-full", ring)}><Icon className="h-10 w-10" aria-hidden /></div>
        <h1 className="text-h1 mt-6 text-forest-deep">{title}</h1>
        <div className="mt-3 text-muted">{children}</div>
        {details && (
          <dl className="mt-8 divide-y divide-line rounded-xl border border-line bg-ivory text-left text-sm">
            {details.map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">{k}</dt><dd className="text-right font-bold text-forest-deep">{v}</dd></div>)}
          </dl>
        )}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">{actions}</div>
        {preview && <p className="mt-6 rounded-lg bg-amber-soft px-3 py-2 text-xs font-semibold text-amber-ink">UI preview — sample content, not a real transaction.</p>}
      </div>
    </div>
  );
}
