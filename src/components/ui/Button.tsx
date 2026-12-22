import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "amber" | "ghost" | "danger" | "light";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,box-shadow,transform,color] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:bg-neutral-soft disabled:text-disabled disabled:shadow-none aria-disabled:pointer-events-none aria-disabled:opacity-60";
const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-deep shadow-sm",
  secondary: "border border-forest/30 bg-surface text-forest hover:bg-sage-soft",
  amber: "bg-amber text-[#10291f] hover:bg-[#d89a55]",
  ghost: "text-forest hover:bg-sage-soft",
  danger: "bg-danger-solid text-white hover:bg-danger-solid-hover",
  light: "bg-canvas text-forest-deep hover:bg-surface",
};
const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-13 px-8 text-base",
  icon: "h-11 w-11",
};
export const buttonStyles = (variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) =>
  cn(base, variants[variant], sizes[size], className);

interface Common { variant?: ButtonVariant; size?: ButtonSize; icon?: ReactNode }

export function Button({ variant, size, icon, loading, className, children, disabled, type = "button", ...rest }:
  Common & { loading?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonStyles(variant, size, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
}

export function LinkButton({ variant, size, icon, className, children, ...rest }: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonStyles(variant, size, className)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
