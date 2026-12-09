"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import RangePicker from "@/components/layout/RangePicker";
import { PageLoader } from "@/components/ui/Feedback";
import Icon, { type IconName } from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { homeFor, useAuth } from "@/lib/auth";
import type { Role, User } from "@/lib/types";

type Item = { href: string; label: string; icon: IconName; exact?: boolean };

const NAV: Record<Role, Item[]> = {
  user: [
    { href: "/vehicles", label: "Explore", icon: "search" },
    { href: "/shops", label: "Shops", icon: "store" },
    { href: "/bookings", label: "Bookings", icon: "calendar" },
    { href: "/kyc", label: "Verify ID", icon: "idcard" },
  ],
  owner: [
    { href: "/owner", label: "Overview", icon: "grid", exact: true },
    { href: "/owner/vehicles", label: "Vehicles", icon: "car" },
    { href: "/owner/bookings", label: "Bookings", icon: "calendar" },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: "chart", exact: true },
    { href: "/admin/shops", label: "Shops", icon: "store" },
    { href: "/admin/bookings", label: "Bookings", icon: "calendar" },
    { href: "/admin/risk", label: "Risk review", icon: "shield" },
  ],
};

const ROLE_LABEL: Record<Role, string> = { user: "Renter", owner: "Shop owner", admin: "Admin" };

function requiredRole(path: string): Role {
  if (path.startsWith("/admin")) return "admin";
  if (path.startsWith("/owner")) return "owner";
  return "user";
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "U";
}

function useActive() {
  const path = usePathname();
  return (i: Item) => (i.exact ? path === i.href : path === i.href || path.startsWith(`${i.href}/`));
}

function Sidebar({ user }: { user: User }) {
  const isActive = useActive();
  return (
    <aside aria-label="Sidebar" className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-white lg:flex">
      <div className="flex h-16 items-center px-5">
        <Logo href={homeFor(user)} />
      </div>
      <nav aria-label="Main" className="flex-1 px-3 py-4">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">{ROLE_LABEL[user.role]}</p>
        <ul className="space-y-1">
          {NAV[user.role].map((i) => {
            const active = isActive(i);
            return (
              <li key={i.href}>
                <Link
                  href={i.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${active ? "text-brand" : "text-slate-600 hover:bg-slate-50 hover:text-ink"}`}
                >
                  {active && <motion.span layoutId="side-active" className="absolute inset-0 rounded-xl bg-brand-soft" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                  <Icon name={i.icon} className="relative h-5 w-5" />
                  <span className="relative">{i.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="m-3 rounded-2xl bg-gradient-to-br from-brand to-brand-dark p-4 text-white">
        <p className="text-sm font-semibold">Demo mode</p>
        <p className="mt-1 text-xs text-white/80">Payments and ID checks are simulated. No real money moves.</p>
      </div>
    </aside>
  );
}

function AccountMenu({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex h-11 items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-2 transition-colors hover:bg-slate-50 sm:pr-3"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-dark text-sm font-semibold text-white">
          {initials(user.full_name)}
        </span>
        <span className="hidden max-w-32 truncate text-sm font-medium text-ink sm:block">{user.full_name.split(" ")[0]}</span>
        <Icon name="chevronDown" className="hidden h-4 w-4 text-slate-500 sm:block" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-13 z-50 w-72 origin-top-right rounded-2xl border border-line bg-white p-4 shadow-lift"
          >
            <p className="truncate text-sm font-semibold text-ink">{user.full_name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
            <span className="mt-2 inline-block rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">{ROLE_LABEL[user.role]}</span>
            <button
              type="button"
              role="menuitem"
              onClick={onLogout}
              className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <Icon name="logout" className="h-4 w-4" />
              Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Topbar({ user, onLogout }: { user: User; onLogout: () => void }) {
  const path = usePathname();
  const showRange = path === "/admin";
  return (
    <header className="glass sticky top-0 z-40 border-b border-line/80 pt-[env(safe-area-inset-top)]">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <div className="lg:hidden">
          <Logo href={homeFor(user)} wordClassName="hidden min-[400px]:inline" />
        </div>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          {showRange && (
            <Suspense fallback={null}>
              <div className="hidden sm:block">
                <RangePicker />
              </div>
            </Suspense>
          )}
          <AccountMenu user={user} onLogout={onLogout} />
        </div>
      </div>
      {showRange && (
        <Suspense fallback={null}>
          <div className="no-scrollbar overflow-x-auto px-4 pb-3 sm:hidden">
            <RangePicker />
          </div>
        </Suspense>
      )}
    </header>
  );
}

function BottomNav({ user }: { user: User }) {
  const isActive = useActive();
  return (
    <nav aria-label="Main mobile" className="glass fixed inset-x-0 bottom-0 z-40 border-t border-line pb-safe lg:hidden">
      <ul className="mx-auto flex max-w-lg">
        {NAV[user.role].map((i) => {
          const active = isActive(i);
          return (
            <li key={i.href} className="flex-1">
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${active ? "text-brand" : "text-slate-500"}`}
              >
                {active && <motion.span layoutId="bottom-active" className="absolute top-0 h-[3px] w-10 rounded-b-full bg-brand" />}
                <Icon name={i.icon} className="h-[22px] w-[22px]" strokeWidth={active ? 2.2 : 1.8} />
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, status, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const needed = requiredRole(path);
  const allowed = !!user && user.role === needed && (user.role === "admin" || user.role_chosen);

  useEffect(() => {
    if (status === "anon") router.replace(`/login?next=${encodeURIComponent(path)}`);
    else if (user && !allowed) router.replace(homeFor(user));
  }, [status, user, allowed, router, path]);

  if (!user || !allowed) return <PageLoader />;

  return (
    <div className="flex min-h-dvh bg-sand">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white">
        Skip to content
      </a>
      <Sidebar user={user} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar user={user} onLogout={logout} />
        <main id="main" tabIndex={-1} className="flex-1 px-4 pb-28 pt-6 outline-none sm:px-6 lg:px-8 lg:pb-12">
          <motion.div key={path} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }} className="mx-auto w-full max-w-7xl">
            {children}
          </motion.div>
        </main>
      </div>
      <BottomNav user={user} />
    </div>
  );
}
