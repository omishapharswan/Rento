"use client";

import { motion } from "framer-motion";
import { ButtonLink } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { VehicleArt } from "@/components/vehicles/VehicleImage";
import type { VehicleCategory } from "@/lib/types";

const ease = [0.2, 0.8, 0.2, 1] as const;

const PREVIEW: { name: string; shop: string; price: string; category: VehicleCategory }[] = [
  { name: "Honda Activa 6G", shop: "Hauz Khas, Delhi", price: "₹450", category: "scooter" },
  { name: "Royal Enfield Classic", shop: "MI Road, Jaipur", price: "₹1,100", category: "bike" },
  { name: "Hyundai Creta", shop: "Churchgate, Mumbai", price: "₹3,800", category: "suv" },
];

export default function Hero() {
  return (
    <section className="relative -mt-16 overflow-hidden pt-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[36rem] w-[64rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,#cfeee3,transparent)]" />
        <div className="absolute right-[-10rem] top-40 h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(closest-side,#fbe3d2,transparent)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0e6b5808_1px,transparent_1px),linear-gradient(to_bottom,#0e6b5808_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      </div>

      <div className="container-page relative grid items-center gap-14 pb-20 pt-12 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:pb-28">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }}
            className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3 py-1.5 text-xs font-semibold text-brand shadow-card backdrop-blur"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
            </span>
            Verified local rental shops across India
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease }}
            className="mt-6 text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-[4.1rem]"
          >
            Rent the right ride,{" "}
            <span className="bg-gradient-to-r from-brand via-brand-400 to-brand bg-clip-text text-transparent">right where you are.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease }}
            className="mt-6 max-w-xl text-lg text-slate-600"
          >
            Rento is a marketplace for scooters, motorbikes, cars and cycles from trusted neighbourhood shops. Compare, request
            and ride in minutes, or list your own fleet.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease }}
            className="mt-9 flex flex-col gap-3 min-[420px]:flex-row"
          >
            <ButtonLink href="/signup" size="lg">
              Get started free
              <Icon name="arrowRight" className="h-5 w-5" />
            </ButtonLink>
            <ButtonLink href="/login?demo=renter" size="lg" variant="secondary">
              <Icon name="bolt" className="h-5 w-5 text-brand" />
              Try the demo
            </ButtonLink>
          </motion.div>
          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600"
          >
            {["No real documents needed", "Test-mode payments", "Works great on mobile"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Icon name="check" className="h-4 w-4 text-brand" strokeWidth={2.4} />
                {t}
              </li>
            ))}
          </motion.ul>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30, rotate: -1 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease }}
          className="relative mx-auto w-full max-w-md lg:max-w-none"
          aria-hidden="true"
        >
          <div className="relative rounded-[2rem] border border-white/70 bg-white/70 p-3 shadow-lift backdrop-blur-xl sm:p-4">
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-white px-4 py-3 text-sm text-slate-500">
              <Icon name="sparkles" className="h-4 w-4 text-brand" />
              scooter under 500 for 2 days in Delhi
            </div>
            <div className="mt-3 grid gap-3">
              {PREVIEW.map((p, i) => (
                <motion.div
                  key={p.name}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.45 + i * 0.12, ease }}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-white p-2.5 shadow-card"
                >
                  <VehicleArt category={p.category} className="h-16 w-24 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{p.name}</p>
                    <p className="truncate text-xs text-slate-500">{p.shop}</p>
                  </div>
                  <p className="pr-2 text-sm font-bold text-ink">
                    {p.price}
                    <span className="block text-right text-[11px] font-normal text-slate-500">/day</span>
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
            transition={{ opacity: { delay: 0.9 }, scale: { delay: 0.9 }, y: { duration: 5, repeat: Infinity, ease: "easeInOut" } }}
            className="absolute -top-6 right-6 hidden items-center sm:flex gap-2 rounded-2xl border border-line bg-white px-3.5 py-2.5 shadow-lift"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Icon name="check" className="h-4 w-4" strokeWidth={2.6} />
            </span>
            <span className="text-sm">
              <span className="block font-semibold text-ink">Booking confirmed</span>
              <span className="block text-xs text-slate-500">Pickup tomorrow, 10:00</span>
            </span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1, y: [0, 8, 0] }}
            transition={{ opacity: { delay: 1.1 }, scale: { delay: 1.1 }, y: { duration: 6, repeat: Infinity, ease: "easeInOut" } }}
            className="absolute -bottom-5 -right-2 flex items-center gap-2 rounded-2xl border border-line bg-white px-3.5 py-2.5 shadow-lift sm:-right-8"
          >
            <Icon name="star" className="h-5 w-5 fill-amber-400 text-amber-400" />
            <span className="text-sm font-semibold text-ink">4.8 shop rating</span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
