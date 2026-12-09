"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { PageLoader } from "@/components/ui/Feedback";
import Logo from "@/components/ui/Logo";
import { useAuth } from "@/lib/auth";
import type { User } from "@/lib/types";

/** Full-screen page for signed-in users (role choice, onboarding). `allow` decides who may stay. */
export default function Standalone({
  allow, redirectTo, children,
}: {
  allow: (user: User) => boolean;
  redirectTo: (user: User) => string;
  children: React.ReactNode;
}) {
  const { user, status, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const ok = !!user && allow(user);

  useEffect(() => {
    if (status === "anon") router.replace(`/login?next=${encodeURIComponent(path)}`);
    else if (user && !ok) router.replace(redirectTo(user));
  }, [status, user, ok, router, path, redirectTo]);

  if (!user || !ok) return <PageLoader />;
  return (
    <div className="relative min-h-dvh overflow-hidden bg-sand">
      <div aria-hidden="true" className="pointer-events-none absolute -top-48 left-1/2 h-[34rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,#d7efe6,transparent)]" />
      <header className="container-page relative flex h-16 items-center justify-between pt-[env(safe-area-inset-top)]">
        <Logo href={path} />
        <button type="button" onClick={logout} className="h-11 rounded-xl px-3 text-sm font-medium text-slate-600 hover:bg-white hover:text-ink">
          Log out
        </button>
      </header>
      <main id="main" className="container-page relative pb-16 pb-safe">{children}</main>
    </div>
  );
}
