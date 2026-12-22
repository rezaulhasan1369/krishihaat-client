"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { useTl } from "@/providers/PrefsProvider";

const control =
  "w-full rounded-xl border border-line bg-surface px-4 text-[0.95rem] text-ink placeholder:text-muted/70 transition-colors focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/25 disabled:cursor-not-allowed disabled:bg-neutral-soft disabled:text-muted read-only:bg-neutral-soft read-only:text-muted aria-[invalid=true]:border-danger";

interface FieldProps { label: string; error?: string; hint?: string; required?: boolean; className?: string; children: (a: { id: string; describedBy?: string; invalid: boolean }) => ReactNode }

/** Label + control + hint/error wiring (aria-describedby, aria-invalid). */
export function Field({ label, error, hint, required, className, children }: FieldProps) {
  const tl = useTl();
  const id = useId();
  const msgId = `${id}-msg`;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {tl(label)}
        {required && <span className="ml-0.5 text-danger" aria-hidden>*</span>}
      </label>
      {children({ id, describedBy: error || hint ? msgId : undefined, invalid: !!error })}
      {(error || hint) && (
        <p id={msgId} role={error ? "alert" : undefined} className={cn("text-meta", error ? "font-medium text-danger" : "text-muted")}>
          {tl((error || hint) as string)}
        </p>
      )}
    </div>
  );
}

export function TextInput({ label, error, hint, required, className, wrapperClassName, ...rest }:
  { label: string; error?: string; hint?: string; wrapperClassName?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} error={error} hint={hint} required={required} className={wrapperClassName}>
      {(a) => <input id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} required={required} className={cn(control, "h-12", className)} {...rest} />}
    </Field>
  );
}

export function TextArea({ label, error, hint, required, className, wrapperClassName, ...rest }:
  { label: string; error?: string; hint?: string; wrapperClassName?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label} error={error} hint={hint} required={required} className={wrapperClassName}>
      {(a) => <textarea id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} required={required} className={cn(control, "min-h-28 py-3", className)} {...rest} />}
    </Field>
  );
}

export function SelectInput({ label, error, hint, required, className, wrapperClassName, children, ...rest }:
  { label: string; error?: string; hint?: string; wrapperClassName?: string } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Field label={label} error={error} hint={hint} required={required} className={wrapperClassName}>
      {(a) => <select id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} required={required} className={cn(control, "h-12 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23657268%22 stroke-width=%222.5%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10", className)} {...rest}>{children}</select>}
    </Field>
  );
}

/** Compact select/search used inside toolbars (visually labelled via aria-label). */
export const toolbarControl = cn(control, "h-11");
