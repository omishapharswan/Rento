"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import Standalone from "@/components/layout/Standalone";
import Icon, { type IconName } from "@/components/ui/Icon";
import Spinner from "@/components/ui/Spinner";
import { chooseRole, errorMessage } from "@/lib/api";
import { homeFor, useAuth } from "@/lib/auth";

const CHOICES: { role: "user" | "owner"; icon: IconName; title: string; body: string; points: string[] }[] = [
  {
    role: "user",
    icon: "car",
    title: "I want to rent a vehicle",
    body: "Browse scooters, bikes and cars from verified shops and book in minutes.",
    points: ["Smart search in plain words", "Price shown before you book"],
  },
  {
    role: "owner",
    icon: "store",
    title: "I want to connect my shop",
    body: "List your fleet, receive booking requests and track your earnings.",
    points: ["Quick demo KYC, no real documents", "Manage everything from your phone"],
  },
];

export default function WelcomePage() {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState<"user" | "owner" | null>(null);

  async function pick(role: "user" | "owner") {
    setBusy(role);
    try {
      const updated = await chooseRole(role);
      setUser(updated);
      router.replace(role === "owner" ? "/onboarding/shop" : "/vehicles");
    } catch (err) {
      toast.error(errorMessage(err));
      setBusy(null);
    }
  }

  return (
    <Standalone allow={(u) => u.role !== "admin" && !u.role_chosen} redirectTo={homeFor}>
      <div className="mx-auto max-w-3xl pt-8 text-center sm:pt-14">
        <p className="text-sm font-semibold text-brand">Welcome{user ? `, ${user.full_name.split(" ")[0]}` : ""} 👋</p>
        <h1 className="mt-3 text-3xl sm:text-4xl">How do you want to use Rento?</h1>
        <p className="mt-3 text-slate-600">Pick one to set up your account. This decides your dashboard.</p>
      </div>
      <div className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-2">
        {CHOICES.map((c, i) => (
          <motion.button
            key={c.role}
            type="button"
            onClick={() => pick(c.role)}
            disabled={!!busy}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            className="group relative flex flex-col rounded-3xl border border-line bg-white p-6 text-left shadow-card transition-[box-shadow,border-color] hover:border-brand-200 hover:shadow-lift disabled:opacity-70 sm:p-7"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand transition-colors group-hover:bg-brand group-hover:text-white">
              {busy === c.role ? <Spinner className="h-6 w-6" /> : <Icon name={c.icon} className="h-7 w-7" />}
            </span>
            <span className="mt-5 text-xl font-semibold text-ink">{c.title}</span>
            <span className="mt-2 text-sm text-slate-600">{c.body}</span>
            <span className="mt-5 space-y-2">
              {c.points.map((p) => (
                <span key={p} className="flex items-center gap-2 text-sm text-slate-700">
                  <Icon name="check" className="h-4 w-4 text-brand" strokeWidth={2.4} />
                  {p}
                </span>
              ))}
            </span>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
              Continue
              <Icon name="arrowRight" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </motion.button>
        ))}
      </div>
    </Standalone>
  );
}
