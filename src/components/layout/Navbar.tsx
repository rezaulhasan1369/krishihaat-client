"use client";

import { AnimatePresence, motion } from "motion/react";
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/brand/Logo";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { useSession } from "@/hooks/useSession";
import { cn } from "@/lib/cn";
import { dashboardHome, publicLinks, roleLabel } from "@/lib/nav";
import { LangToggle, ThemeToggle } from "@/components/layout/Toggles";
import { useT, useTl } from "@/providers/PrefsProvider";

/** Spec: clicking the profile image opens a dropdown with the name, a role badge, a Dashboard link and Logout. Disclosure pattern (aria-expanded/aria-controls); one instance per page, so ids are unique. */
function ProfileMenu({ name, photo, roleText, dashboardHref, onLogout }: { name: string; photo?: string | null; roleText: string; dashboardHref: string; onLogout: () => void }) {
  const t = useT();
  const pathname = usePathname();
  const menuId = useId();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname; // the menu belongs to the route it was opened on, so navigating closes it without an effect
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpenFor(null); trigger.current?.focus(); } };
    const onDown = (e: PointerEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpenFor(null); };
    document.addEventListener("keydown", onKey); document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);
  return (
    <div ref={root} className="relative" onBlur={(e) => { if (open && !root.current?.contains(e.relatedTarget as Node | null)) setOpenFor(null); }}>
      <button ref={trigger} type="button" onClick={() => setOpenFor(open ? null : pathname)} aria-expanded={open} aria-controls={menuId} aria-haspopup="true" aria-label={t("Account menu for {name}", { name })}
        className="grid h-11 w-11 place-items-center rounded-full outline-none ring-offset-2 transition hover:ring-2 hover:ring-sage focus-visible:ring-2 focus-visible:ring-forest">
        <Avatar name={name} photo={photo} />
      </button>
      <div id={menuId} hidden={!open} className="absolute right-0 top-full z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-surface p-3 shadow-xl">
        <div className="flex items-center gap-3 border-b border-line pb-3">
          <Avatar name={name} photo={photo} className="h-11 w-11" />
          <div className="min-w-0 leading-tight"><p className="truncate text-sm font-bold">{name}</p><Badge tone="amber" className="mt-1">{roleText}</Badge></div>
        </div>
        <div className="mt-3 space-y-2">
          <Link href={dashboardHref} className={buttonStyles("primary", "sm", "w-full")}><LayoutDashboard className="h-4 w-4" aria-hidden />{t("Dashboard")}</Link>
          <button type="button" onClick={onLogout} className={buttonStyles("secondary", "sm", "w-full")}><LogOut className="h-4 w-4" aria-hidden />{t("Log out")}</button>
        </div>
      </div>
    </div>
  );
}

export function Navbar() {
  const t = useT();
  const tl = useTl();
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
    if (!r.ok) { toast.error(r.message ? tl(r.message) : t("Sign-out didn't complete. You are still signed in.")); return; }
    setOpenFor(null); toast.success(t("You have been signed out.")); router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label={t("Primary")} className="hidden items-center gap-1 lg:flex">
          {publicLinks.map((l) => (
            <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}
              className={cn("rounded-full px-4 py-2 text-sm font-semibold transition-colors", active(l.href) ? "bg-sage-soft text-forest-deep" : "text-ink/80 hover:bg-surface hover:text-forest")}>
              {tl(l.label)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 max-lg:ml-auto">
          <span className="hidden items-center gap-2 sm:flex"><LangToggle /><ThemeToggle /></span>
          {user ? (
            <ProfileMenu name={user.name} photo={user.photo} roleText={tl(roleLabel[user.role])} dashboardHref={dashboardHome[user.role]} onLogout={logout} />
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Link href="/login" className={buttonStyles("ghost", "sm")}>{t("Login")}</Link>
              <Link href="/register" className={buttonStyles("primary", "sm")}>{t("Register")}</Link>
            </div>
          )}
        </div>
        <button ref={toggler} onClick={() => setOpenFor(open ? null : pathname)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? t("Close menu") : t("Open menu")}
          className="grid h-11 w-11 place-items-center rounded-full text-forest hover:bg-surface lg:hidden">
          {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div key="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 top-16 z-30 bg-brand-deep/40 lg:hidden" onClick={() => setOpenFor(null)} aria-hidden />
            <motion.nav key="panel" id="mobile-nav" aria-label={t("Mobile")} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}
              className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-canvas px-4 pb-6 pt-3 shadow-xl lg:hidden">
              <ul className="space-y-1">
                {publicLinks.map((l) => (
                  <li key={l.href}><Link href={l.href} aria-current={active(l.href) ? "page" : undefined} className={cn("flex h-12 items-center rounded-xl px-4 text-base font-semibold", active(l.href) ? "bg-sage-soft text-forest-deep" : "text-ink")}>{tl(l.label)}</Link></li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4 sm:hidden"><span className="text-sm font-semibold text-muted">{t("Language & theme")}</span><span className="flex items-center gap-2"><LangToggle /><ThemeToggle /></span></div>
              <div className="mt-4 border-t border-line pt-4">
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 px-1"><Avatar name={user.name} photo={user.photo} className="h-11 w-11" /><div><p className="font-bold">{user.name}</p><Badge tone="amber">{tl(roleLabel[user.role])}</Badge></div></div>
                    <Link href={dashboardHome[user.role]} className={buttonStyles("primary", "md", "w-full")}><LayoutDashboard className="h-4 w-4" aria-hidden />{t("Dashboard")}</Link>
                    <button onClick={logout} className={buttonStyles("secondary", "md", "w-full")}><LogOut className="h-4 w-4" aria-hidden />{t("Log out")}</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link href="/login" className={buttonStyles("secondary", "md")}>{t("Login")}</Link>
                    <Link href="/register" className={buttonStyles("primary", "md")}>{t("Register")}</Link>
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
