"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "@/components/Icon";
import Logo from "@/components/Logo";
import type { User } from "@/lib/auth";

type Item = { href: string; label: string; icon: IconName; exact?: boolean };
type Section = { title: string; items: Item[] };

function sectionsFor(role: User["role"]): Section[] {
  const sections: Section[] = [
    {
      title: "Discover",
      items: [
        { href: "/", label: "Overview", icon: "home", exact: true },
        { href: "/shops", label: "Rental shops", icon: "store" },
        { href: "/vehicles", label: "Vehicles", icon: "car" },
      ],
    },
    {
      title: "My account",
      items: [
        { href: "/bookings", label: "My bookings", icon: "calendar" },
        { href: "/kyc", label: "Verify ID", icon: "idcard" },
      ],
    },
  ];
  if (role !== "user") {
    sections.push({
      title: "Owner",
      items: [
        { href: "/owner", label: "Owner dashboard", icon: "grid", exact: true },
        { href: "/owner/shops/new", label: "Register a shop", icon: "plus" },
      ],
    });
  }
  if (role === "admin") {
    sections.push({
      title: "Admin",
      items: [{ href: "/admin", label: "Admin review", icon: "shield" }],
    });
  }
  sections.push({
    title: "Help",
    items: [{ href: "/how-it-works", label: "How it works", icon: "help" }],
  });
  return sections;
}

interface SidebarProps {
  user: User;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
}

export default function Sidebar({ user, collapsed, mobileOpen, onToggleCollapsed, onCloseMobile }: SidebarProps) {
  const path = usePathname();
  const sections = sectionsFor(user.role);

  const isActive = (i: Item) => (i.exact ? path === i.href : path === i.href || path.startsWith(`${i.href}/`));

  const itemClass = (active: boolean) =>
    `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
      collapsed ? "lg:mx-auto lg:h-11 lg:w-11 lg:justify-center lg:px-0 lg:py-0" : ""
    } ${active ? "bg-brand text-white" : "text-slate-700 hover:bg-slate-100"}`;

  const labelClass = collapsed ? "lg:hidden" : "";

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-ink/40 lg:hidden" onClick={onCloseMobile} aria-hidden="true" />
      )}

      <aside
        aria-label="Sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-line bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:shrink-0 lg:translate-x-0 lg:transition-[width] ${
          collapsed ? "lg:w-[76px]" : "lg:w-64"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div
          className={`flex h-16 shrink-0 items-center justify-between px-4 ${
            collapsed ? "lg:justify-center lg:px-0" : ""
          }`}
        >
          <Logo wordClassName={collapsed ? "lg:hidden" : ""} />
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close menu"
            className="rounded-full p-2 text-slate-600 transition-colors hover:bg-slate-100 lg:hidden"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pb-4 pt-2">
          {sections.map((s) => (
            <div
              key={s.title}
              className={`mt-5 first:mt-0 ${
                collapsed ? "lg:mt-3 lg:border-t lg:border-line lg:pt-3 lg:first:mt-0 lg:first:border-0 lg:first:pt-0" : ""
              }`}
            >
              <p
                className={`px-4 pb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 ${labelClass}`}
              >
                {s.title}
              </p>
              <ul className="space-y-1">
                {s.items.map((i) => {
                  const active = isActive(i);
                  return (
                    <li key={i.href}>
                      <Link
                        href={i.href}
                        onClick={onCloseMobile}
                        aria-current={active ? "page" : undefined}
                        title={collapsed ? i.label : undefined}
                        className={itemClass(active)}
                      >
                        <Icon name={i.icon} className="h-5 w-5 shrink-0" />
                        <span className={`truncate ${labelClass}`}>{i.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="hidden border-t border-line p-3 lg:block">
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand" : undefined}
            className={`flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 ${
              collapsed ? "justify-center px-0" : ""
            }`}
          >
            <Icon name={collapsed ? "chevronRight" : "chevronLeft"} className="h-5 w-5 shrink-0" />
            <span className={collapsed ? "hidden" : ""}>Collapse</span>
          </button>
        </div>
      </aside>
    </>
  );
}