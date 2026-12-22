"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";
import { useT, useTl } from "@/providers/PrefsProvider";

interface DialogProps { open: boolean; onClose: () => void; title: string; description?: string; children?: ReactNode; footer?: ReactNode; className?: string }

/** Accessible modal built on the native <dialog> element (focus trap, Esc to close, inert background). */
export function Dialog({ open, onClose, title, description, children, footer, className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const t = useT();
  const tl = useTl();
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      aria-labelledby={`${id}-t`}
      aria-describedby={description ? `${id}-d` : undefined}
      className={cn("kh-dialog m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-brand-deep/50", className)}
    >
      {open && (
        <div className="flex max-h-[85vh] flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
            <div>
              <h2 id={`${id}-t`} className="text-h3">{tl(title)}</h2>
              {description && <p id={`${id}-d`} className="mt-1.5 text-sm text-muted">{tl(description)}</p>}
            </div>
            <button onClick={onClose} aria-label={t("Close dialog")} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-sage-soft hover:text-ink"><X className="h-5 w-5" aria-hidden /></button>
          </div>
          {children && <div className="overflow-y-auto px-6 py-5">{children}</div>}
          {footer && <div className="flex flex-col-reverse gap-2 border-t border-line bg-canvas/60 px-6 py-4 sm:flex-row sm:justify-end">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

interface ConfirmProps { open: boolean; onClose: () => void; onConfirm: () => void; title: string; description: string; confirmLabel: string; danger?: boolean; children?: ReactNode }

export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel, danger, children }: ConfirmProps) {
  const t = useT();
  const tl = useTl();
  return (
    <Dialog
      open={open} onClose={onClose} title={title} description={description}
      footer={<>
        <Button variant="secondary" onClick={onClose}>{t("Keep as is")}</Button>
        <Button variant={danger ? "danger" : "primary"} onClick={() => { onConfirm(); onClose(); }}>{tl(confirmLabel)}</Button>
      </>}
    >
      {children}
    </Dialog>
  );
}
