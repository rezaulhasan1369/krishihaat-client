"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronsLeft, ChevronsRight, Globe, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSession } from "@/hooks/useSession";
import { cn } from "@/lib/cn";
import { dashboardNav, requiredRole, type NavItem } from "@/lib/dashboard-nav";
import { dashboardHome, roleLabel } from "@/lib/nav";
import type { Role } from "@/types/domain";

function NavList({ items, pathname, collapsed, onNavigate }: { items: NavItem[]; pathname: string; collapsed?: boolean; onNavigate?: () => void }) {
  return (
    <ul className="space-y-1">
      {items.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <li key={href}>
            <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} title={collapsed ? label : undefined}
              className={cn("flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors", collapsed && "justify-center px-0", active ? "bg-forest text-white" : "text-ink/80 hover:bg-sage-soft hover:text-forest-deep")}>
              <Icon className="h-5 w-5 shrink-0" aria-hidden />
              <span className={cn(collapsed && "sr-only")}>{label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function crumbs(pathname: string, items: NavItem[]) {
  const hit = [...items].sort((a, b) => b.href.length - a.href.length).find((i) => pathname.startsWith(i.href));
  const parts = [{ label: "Dashboard", href: "/dashboard" }];
  if (hit) parts.push({ label: hit.label, href: hit.href });
  if (pathname.includes("/my-batches/")) parts.push({ label: "Batch orders", href: pathname });
  return parts;
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, status, error, refresh, signOut, expired, signedOut } = useSession();
  const [collapsed, setCollapsed] = useState(false);
  const [openFor, setOpenFor] = useState<string | null>(null);
  const drawer = openFor === pathname;

  useEffect(() => {
    if (!drawer) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenFor(null);
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; document.removeEventListener("keydown", onKey); };
  }, [drawer]);

  // Protected-route guard (UX only: every API call is authorised again by the server).
  // Anonymous visitors are sent to the login page and returned to this exact destination afterwards.
  useEffect(() => {
    if (status === "anonymous" && !signedOut) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, signedOut, pathname, router]);

  if (isLoading) {
    return (
      <main className="grid min-h-[70dvh] place-items-center px-4" aria-busy="true" aria-label="Checking your session">
        <div className="w-full max-w-md space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-40 w-full" /></div>
      </main>
    );
  }
  if (status === "error") {
    return <main className="grid min-h-[70dvh] place-items-center px-4"><ErrorState title="Can’t verify your session" message={error ?? "The server is unavailable right now."} onRetry={() => void refresh()} /></main>;
  }
  if (!user) {
    return (
      <main className="grid min-h-[70dvh] place-items-center px-4">
        <EmptyState as="h1" className="max-w-lg" title={expired ? "Your session has ended" : "Sign in to view your dashboard"} description="Redirecting you to the login page…"
          action={<div className="flex flex-wrap justify-center gap-3"><Link href={`/login?next=${encodeURIComponent(pathname)}`} className={buttonStyles("primary")}>Login</Link><Link href="/" className={buttonStyles("secondary")}>Back to home</Link></div>} />
      </main>
    );
  }
  const need = requiredRole(pathname);
  if (need && need !== user.role) {
    return (
      <main className="grid min-h-[70dvh] place-items-center px-4">
        <EmptyState as="h1" className="max-w-lg" title="Access restricted" description={`This area is for ${roleLabel[need as Role]} accounts. You are signed in as ${roleLabel[user.role]}.`}
          action={<Link href={dashboardHome[user.role]} className={buttonStyles("primary")}>Go to my dashboard</Link>} />
      </main>
    );
  }

  const items = dashboardNav[user.role];
  const logout = async () => {
    const r = await signOut();
    if (!r.ok) { toast.error(r.message ?? "Sign-out didn't complete. You are still signed in."); return; }
    toast.success("You have been signed out."); router.replace("/");
  };
  const trail = crumbs(pathname, items);

  const sidebarBody = (narrow: boolean) => (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-16 items-center border-b border-line px-4", narrow && "justify-center px-0")}>{narrow ? <Link href="/" aria-label="KrishiHaat home"><LogoMark /></Link> : <Logo />}</div>
      <nav aria-label="Dashboard" className="flex-1 overflow-y-auto p-3"><NavList items={items} pathname={pathname} collapsed={narrow} onNavigate={() => setOpenFor(null)} /></nav>
      <div className="space-y-1 border-t border-line p-3">
        <Link href="/" title={narrow ? "Back to website" : undefined} className={cn("flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-ink/80 hover:bg-sage-soft", narrow && "justify-center px-0")}><Globe className="h-5 w-5 shrink-0" aria-hidden /><span className={cn(narrow && "sr-only")}>Back to website</span></Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-ivory">
      <aside aria-label="Sidebar" className={cn("sticky top-0 hidden h-dvh shrink-0 border-r border-line bg-white transition-[width] duration-300 lg:block", collapsed ? "w-[76px]" : "w-64")}>
        {sidebarBody(collapsed)}
        <button onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-pressed={collapsed} className="absolute -right-3.5 top-20 grid h-7 w-7 place-items-center rounded-full border border-line bg-white text-muted shadow-sm hover:text-forest">
          {collapsed ? <ChevronsRight className="h-4 w-4" aria-hidden /> : <ChevronsLeft className="h-4 w-4" aria-hidden />}
        </button>
      </aside>

      <AnimatePresence>
        {drawer && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-forest-deep/50" onClick={() => setOpenFor(null)} />
            <motion.aside initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "tween", duration: 0.25 }} className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-2xl">
              <button onClick={() => setOpenFor(null)} aria-label="Close menu" className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full hover:bg-sage-soft"><X className="h-5 w-5" aria-hidden /></button>
              {sidebarBody(false)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-ivory/90 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button onClick={() => setOpenFor(pathname)} aria-label="Open menu" aria-expanded={drawer} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-forest hover:bg-white lg:hidden"><Menu className="h-6 w-6" aria-hidden /></button>
            <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm text-muted sm:flex">
              {trail.map((t, i) => <span key={t.label} className="flex items-center gap-1.5">{i > 0 && <span aria-hidden>/</span>}{i === trail.length - 1 ? <span className="truncate font-bold text-ink" aria-current="page">{t.label}</span> : <span>{t.label}</span>}</span>)}
            </nav>
            <Logo className="sm:hidden" />
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden md:block"><Link href="/" className={buttonStyles("ghost", "sm")}><Globe className="h-4 w-4" aria-hidden />Home</Link></span>
            <div className="flex items-center gap-2.5">
              <Avatar name={user.name} photo={user.photo} />
              <div className="hidden leading-tight sm:block"><p className="max-w-40 truncate text-sm font-bold">{user.name}</p><Badge tone="amber" className="mt-0.5">{roleLabel[user.role]}</Badge></div>
            </div>
            <button onClick={logout} aria-label="Log out" className="grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-white hover:text-danger"><LogOut className="h-4 w-4" aria-hidden /></button>
          </div>
        </header>
        <main id="main" className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
