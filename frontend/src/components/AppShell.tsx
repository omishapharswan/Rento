"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import Footer, { AppFooter } from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const slimFooter = path === "/login" || path === "/register";

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
  };

  return (
    <div className={user ? "flex min-h-screen bg-sand" : "public-shell flex min-h-screen flex-col"}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      {user && (
        <Sidebar
          user={user}
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onToggleCollapsed={() => setCollapsed((v) => !v)}
          onCloseMobile={() => setMobileOpen(false)}
        />
      )}

      <div className={user ? "flex min-w-0 flex-1 flex-col" : "contents"}>
        {user ? <Topbar user={user} onOpenMenu={() => setMobileOpen(true)} onLogout={handleLogout} /> : <Navbar />}
        <div id="main-content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </div>
        {loading ? null : user || slimFooter ? <AppFooter /> : <Footer />}
      </div>
    </div>
  );
}