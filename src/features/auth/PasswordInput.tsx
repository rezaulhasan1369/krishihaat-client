"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type InputHTMLAttributes } from "react";
import { Field } from "@/components/ui/Field";
import { useT } from "@/providers/PrefsProvider";

export function PasswordInput({ label, error, hint, ...rest }: { label: string; error?: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const t = useT();
  const [show, setShow] = useState(false);
  return (
    <Field label={label} error={error} hint={hint} required>
      {(a) => (
        <div className="relative">
          <input id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} type={show ? "text" : "password"} required
            className="h-12 w-full rounded-xl border border-line bg-surface pl-4 pr-12 text-[0.95rem] focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/25 aria-[invalid=true]:border-danger" {...rest} />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? t("Hide password") : t("Show password")} aria-pressed={show} className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-sage-soft">
            {show ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
          </button>
        </div>
      )}
    </Field>
  );
}
