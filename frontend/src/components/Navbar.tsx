"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import Logo from "@/components/Logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How it works" },
];

export default function Navbar() {
  const { loading } = useAuth();
  const path = usePathname();

  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  const linkClass = (href: string) =>
    `whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
      isActive(href) ? "bg-brand-soft text-brand" : "text-slate-600 hover:bg-slate-100 hover:text-brand"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/90 backdrop-blur">
      <div className="grid h-16 grid-cols-[1fr_auto] items-center px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr] lg:px-10">
        <Logo className="justify-self-start" />

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={linkClass(l.href)}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          {loading ? (
            <div className="h-9 w-28 animate-pulse rounded-full bg-slate-100" />
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-brand"
              >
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

      <nav aria-label="Main mobile" className="flex gap-1 overflow-x-auto border-t border-line px-3 py-2 md:hidden">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={isActive(l.href) ? "page" : undefined}
            className={`shrink-0 ${linkClass(l.href)}`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}