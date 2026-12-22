"use client";

import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useTl } from "@/providers/PrefsProvider";

export interface MenuItem { label: string; icon?: ReactNode; onSelect?: () => void; href?: string; danger?: boolean; disabled?: boolean }

/** Row-action dropdown. Positioned with `fixed` so it is never clipped by scrolling table wrappers. */
export function RowMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const tl = useTl();
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const open = pos !== null;

  useEffect(() => {
    if (!open) return;
    const close = () => setPos(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { close(); btn.current?.focus(); }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const els = [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? [])];
        const i = els.indexOf(document.activeElement as HTMLElement);
        els[(i + (e.key === "ArrowDown" ? 1 : -1) + els.length) % els.length]?.focus();
      }
    };
    const onDown = (e: MouseEvent) => { if (!menu.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) close(); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    menu.current?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')?.focus();
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); window.removeEventListener("scroll", close, true); window.removeEventListener("resize", close); };
  }, [open]);

  const toggle = () => {
    if (open) return setPos(null);
    const r = btn.current!.getBoundingClientRect();
    setPos({ top: r.bottom + 6, right: window.innerWidth - r.right });
  };
  const cls = (i: MenuItem) => cn("flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium outline-none focus-visible:bg-sage-soft", i.danger ? "text-danger hover:bg-danger-soft" : "text-ink hover:bg-sage-soft", i.disabled && "pointer-events-none opacity-45");

  return (
    <>
      <button ref={btn} onClick={toggle} aria-haspopup="menu" aria-expanded={open} aria-label={tl(label)} className="grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-sage-soft hover:text-ink">
        <MoreHorizontal className="h-5 w-5" aria-hidden />
      </button>
      {open && (
        <div ref={menu} role="menu" aria-label={tl(label)} style={{ top: pos.top, right: pos.right }} className="kh-pop fixed z-50 min-w-52 rounded-xl border border-line bg-surface p-1.5 shadow-2xl">
          {items.map((it) => it.href ? (
            <Link key={it.label} role="menuitem" href={it.href} className={cls(it)} onClick={() => setPos(null)}>{it.icon}{tl(it.label)}</Link>
          ) : (
            <button key={it.label} role="menuitem" aria-disabled={it.disabled} tabIndex={-1} className={cls(it)} onClick={() => { if (it.disabled) return; setPos(null); it.onSelect?.(); }}>{it.icon}{tl(it.label)}</button>
          ))}
        </div>
      )}
    </>
  );
}
