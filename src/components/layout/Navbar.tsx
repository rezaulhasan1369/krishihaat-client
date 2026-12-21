"use client";

import { AnimatePresence, motion } from "motion/react";
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/brand/Logo";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { useSession } from "@/hooks/useSession";
import { cn } from "@/lib/cn";
import { dashboardHome, publicLinks, roleLabel } from "@/lib/nav";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useSession();
  // The drawer is open only for the route it was opened on, so navigating closes it without an effect.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const toggler = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpenFor(null); toggler.current?.focus(); } };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; document.removeEventListener("keydown", onKey); };
  }, [open]);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const logout = async () => {
    const r = await signOut();
    if (!r.ok) { toast.error(r.message ?? "Sign-out didn't complete. You are still signed in."); return; }
    setOpenFor(null); toast.success("You have been signed out."); router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-ivory/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {publicLinks.map((l) => (
            <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}
              className={cn("rounded-full px-4 py-2 text-sm font-semibold transition-colors", active(l.href) ? "bg-sage-soft text-forest-deep" : "text-ink/80 hover:bg-white hover:text-forest")}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <div className="flex items-center gap-2.5 pr-1">
                <Avatar name={user.name} photo={user.photo} />
                <div className="leading-tight"><p className="max-w-36 truncate text-sm font-bold">{user.name}</p><Badge tone="amber" className="mt-0.5">{roleLabel[user.role]}</Badge></div>
              </div>
              <Link href={dashboardHome[user.role]} className={buttonStyles("secondary", "sm")}><LayoutDashboard className="h-4 w-4" aria-hidden />Dashboard</Link>
              <button onClick={logout} aria-label="Log out" className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-white hover:text-danger"><LogOut className="h-4 w-4" aria-hidden /></button>
            </>
          ) : (
            <>
              <Link href="/login" className={buttonStyles("ghost", "sm")}>Login</Link>
              <Link href="/register" className={buttonStyles("primary", "sm")}>Register</Link>
            </>
          )}
        </div>
        <button ref={toggler} onClick={() => setOpenFor(open ? null : pathname)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"}
          className="grid h-11 w-11 place-items-center rounded-full text-forest hover:bg-white lg:hidden">
          {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div key="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 top-16 z-30 bg-forest-deep/40 lg:hidden" onClick={() => setOpenFor(null)} aria-hidden />
            <motion.nav key="panel" id="mobile-nav" aria-label="Mobile" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}
              className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-ivory px-4 pb-6 pt-3 shadow-xl lg:hidden">
              <ul className="space-y-1">
                {publicLinks.map((l) => (
                  <li key={l.href}><Link href={l.href} aria-current={active(l.href) ? "page" : undefined} className={cn("flex h-12 items-center rounded-xl px-4 text-base font-semibold", active(l.href) ? "bg-sage-soft text-forest-deep" : "text-ink")}>{l.label}</Link></li>
                ))}
              </ul>
              <div className="mt-4 border-t border-line pt-4">
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 px-1"><Avatar name={user.name} photo={user.photo} className="h-11 w-11" /><div><p className="font-bold">{user.name}</p><Badge tone="amber">{roleLabel[user.role]}</Badge></div></div>
                    <Link href={dashboardHome[user.role]} className={buttonStyles("primary", "md", "w-full")}><LayoutDashboard className="h-4 w-4" aria-hidden />Dashboard</Link>
                    <button onClick={logout} className={buttonStyles("secondary", "md", "w-full")}><LogOut className="h-4 w-4" aria-hidden />Log out</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link href="/login" className={buttonStyles("secondary", "md")}>Login</Link>
                    <Link href="/register" className={buttonStyles("primary", "md")}>Register</Link>
                  </div>
                )}
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
