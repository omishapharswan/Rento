"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

export default function Navbar() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-bold text-white shadow-sm">
            R
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-900">Rento</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <Link href="/" className="transition hover:text-indigo-600">Explore</Link>
          <Link href="/#how-it-works" className="transition hover:text-indigo-600">How it works</Link>
          <Link href="/#shops" className="transition hover:text-indigo-600">Rental shops</Link>
          {user && <Link href="/bookings" className="transition hover:text-indigo-600">My bookings</Link>}
          {user && <Link href="/kyc" className="transition hover:text-indigo-600">Verify ID</Link>}
          {user?.role === "admin" && <Link href="/admin" className="transition hover:text-indigo-600">Admin</Link>}
          {user && user.role !== "user" && <Link href="/owner" className="transition hover:text-indigo-600">Dashboard</Link>}
        </nav>

        <div className="flex items-center gap-2">
          {loading ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-slate-100" />
          ) : user ? (
            <>
              <span className="hidden text-sm font-medium text-slate-700 sm:inline">
                {user.full_name.split(" ")[0]}
                <span className="ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold capitalize text-indigo-700">
                  {user.role}
                </span>
              </span>
              <button
                onClick={logout}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}



