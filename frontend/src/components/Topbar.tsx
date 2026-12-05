"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import type { User } from "@/lib/auth";

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
  return letters || "U";
}

export default function Topbar({
  user,
  onOpenMenu,
  onLogout,
}: {
  user: User;
  onOpenMenu: () => void;
  onLogout: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/shops?q=${encodeURIComponent(q)}` : "/shops");
  }

  const initials = initialsOf(user.full_name);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-line bg-white px-3 sm:gap-3 sm:px-4 lg:px-6">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open menu"
        className="rounded-full p-2.5 text-slate-600 transition-colors hover:bg-slate-100 lg:hidden"
      >
        <Icon name="menu" className="h-6 w-6" />
      </button>

      <div className="lg:hidden">
        <Logo wordClassName="hidden sm:inline" />
      </div>

      <form
        role="search"
        onSubmit={onSearch}
        className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-slate-50 px-4 transition-colors focus-within:border-brand focus-within:bg-white focus-within:ring-2 focus-within:ring-brand/20 md:max-w-xl lg:max-w-2xl"
      >
        <Icon name="search" className="h-5 w-5 shrink-0 text-slate-500" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search rental shops"
          aria-label="Search rental shops"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-slate-500 focus-visible:outline-none"
        />
      </form>

      <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
        <Link
          href="/how-it-works"
          className="hidden flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-brand md:flex"
        >
          <Icon name="help" className="h-5 w-5" />
          Help
        </Link>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={open}
            aria-label="Account menu"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            {initials}
          </button>

          {open && (
            <div className="absolute right-0 top-12 w-72 rounded-2xl border border-line bg-white p-4 shadow-xl">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand text-base font-semibold text-white">
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{user.full_name}</p>
                  <p className="truncate text-xs text-slate-500">{user.email}</p>
                </div>
              </div>
              <span className="mt-3 inline-block rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-medium capitalize text-brand">
                {user.role}
              </span>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-brand hover:text-brand"
              >
                <Icon name="logout" className="h-4 w-4" />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}