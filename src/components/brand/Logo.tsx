"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { useT } from "@/providers/PrefsProvider";

/** The mark follows the theme through CSS variables (--logo-bg / --logo-stem), so it stays legible on light and dark surfaces. */
export function LogoMark({ className, dark }: { className?: string; dark?: boolean }) {
  const bg = dark ? "#F7F5EF" : "var(--logo-bg)";
  const stem = dark ? "#234C3D" : "var(--logo-stem)";
  return (
    <svg viewBox="0 0 64 64" className={cn("h-9 w-9 shrink-0", className)} aria-hidden focusable="false">
      <rect width="64" height="64" rx="16" style={{ fill: bg }} />
      <path d="M32 49V27" style={{ stroke: stem }} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M32 33c-8.5 0-13.5-5-13.5-12.5 8.5 0 13.5 5 13.5 12.5Z" fill="#7BA16B" />
      <path d="M32 28c0-7.5 5-12.5 13.5-12.5C45.5 23 40.5 28 32 28Z" style={{ fill: stem }} />
      <path d="M17 49h30" stroke="#C98A45" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

/** Horizontal brand lockup. `dark` = for dark (forest) backgrounds. */
export function Logo({ dark, className, href = "/" }: { dark?: boolean; className?: string; href?: string | null }) {
  const t = useT();
  const inner = (
    <>
      <LogoMark dark={dark} />
      <span className={cn("font-display text-[1.45rem] font-bold leading-none tracking-tight", dark ? "text-ivory" : "text-forest-deep")}>
        Krishi<span className={dark ? "text-[#E2B27A]" : "text-amber-deep"}>Haat</span>
      </span>
    </>
  );
  const cls = cn("inline-flex items-center gap-2.5", className);
  return href ? <Link href={href} className={cls} aria-label={t("KrishiHaat home")}>{inner}</Link> : <span className={cls}>{inner}</span>;
}
