"use client";

import { AlertTriangle, Inbox, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";
import { useT, useTl } from "@/providers/PrefsProvider";

export function EmptyState({ title, description, action, icon, className, as: H = "h3" }: { title: string; description?: string; action?: ReactNode; icon?: ReactNode; className?: string; as?: "h1" | "h2" | "h3" }) {
  const tl = useTl();
  return (
    <div className={cn("flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center", className)}>
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-sage-soft text-forest">{icon ?? <Inbox className="h-6 w-6" aria-hidden />}</div>
      <H className="text-h3 text-ink">{tl(title)}</H>
      {description && <p className="mt-2 max-w-md text-sm text-muted">{tl(description)}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ title, message, onRetry, className }: { title?: string; message?: string; onRetry?: () => void; className?: string }) {
  const t = useT();
  const tl = useTl();
  return (
    <div role="alert" className={cn("flex flex-col items-center rounded-2xl border border-danger/25 bg-danger-soft/60 px-6 py-12 text-center", className)}>
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-surface text-danger"><AlertTriangle className="h-6 w-6" aria-hidden /></div>
      <h3 className="text-h3 text-ink">{title ? tl(title) : t("Something went wrong")}</h3>
      <p className="mt-2 max-w-md text-sm text-muted">{message ? tl(message) : t("We could not load this content. Please try again.")}</p>
      {onRetry && <Button className="mt-5" variant="secondary" icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={onRetry}>{t("Try again")}</Button>}
    </div>
  );
}

/** Inline API error banner for forms and panels. */
export function ApiError({ message }: { message: string }) {
  const tl = useTl();
  return (
    <p role="alert" className="flex items-start gap-2 rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{tl(message)}
    </p>
  );
}
