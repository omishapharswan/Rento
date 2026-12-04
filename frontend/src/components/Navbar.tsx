"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const path = usePathname();

  const links = [
    { href: "/", label: "Home", show: true },
    { href: "/shops", label: "Shops", show: true },
    { href: "/vehicles", label: "Vehicles", show: true },
    { href: "/how-it-works", label: "How it works", show: true },
    { href: "/bookings", label: "Bookings", show: Boolean(user) },
    { href: "/kyc", label: "Verify ID", show: Boolean(user) },
    { href: "/owner", label: "Dashboard", show: Boolean(user) && user?.role !== "user" },
    { href: "/admin", label: "Admin", show: user?.role === "admin" },
  ].filter((l) => l.show);

  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  const linkClass = (href: string) =>
    `whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
      isActive(href) ? "bg-brand/10 text-brand" : "text-slate-600 hover:text-brand"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white">
      <div className="grid h-16 grid-cols-[1fr_auto] items-center px-4 sm:px-6 lg:px-10 xl:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="flex items-center gap-2.5 justify-self-start">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand font-display text-xl font-medium text-white">
            R
          </span>
          <span className="font-display text-2xl font-medium text-ink">Rento</span>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          {loading ? (
            <div className="h-9 w-28 animate-pulse rounded-full bg-slate-100" />
          ) : user ? (
            <>
              <span className="hidden items-center gap-2 text-sm text-slate-700 sm:flex">
                {user.full_name.split(" ")[0]}
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-600">
                  {user.role}
                </span>
              </span>
              <button
                onClick={logout}
                className="rounded-full border border-line px-5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-brand hover:text-brand"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:text-brand">
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto border-t border-line px-3 py-2 xl:hidden">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className={`shrink-0 ${linkClass(l.href)}`}>
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}