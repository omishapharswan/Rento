"use client";

import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";

const LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#how", label: "How it works" },
  { href: "/#demo", label: "Try the demo" },
];

export default function PublicNavbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 pt-[env(safe-area-inset-top)]">
      <div className={`transition-[background-color,box-shadow,border-color] duration-300 ${scrolled ? "glass border-b border-white/60 shadow-[0_8px_30px_-12px_rgb(15_26_23/0.18)]" : "border-b border-transparent"}`}>
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-white/70 hover:text-ink">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <ButtonLink href="/login" variant="ghost" size="sm" className="h-11 px-3 sm:px-4">Log in</ButtonLink>
            <ButtonLink href="/signup" size="sm" className="h-11 px-4">Sign up</ButtonLink>
          </div>
        </div>
      </div>
    </header>
  );
}
