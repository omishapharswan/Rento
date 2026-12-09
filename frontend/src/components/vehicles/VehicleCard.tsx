"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import VehicleImage from "@/components/vehicles/VehicleImage";
import { CATEGORY_LABEL, money } from "@/lib/format";
import type { VehicleListItem } from "@/lib/types";

type CardVehicle = Pick<VehicleListItem, "id" | "name" | "category" | "pricePerDay" | "pricePerHour" | "isAvailable" | "imageUrl" | "shopName" | "shopCity"> & { shopRating?: number };

export default function VehicleCard({ v, priority, query = "" }: { v: CardVehicle; priority?: boolean; query?: string }) {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition-shadow duration-300 hover:shadow-lift"
    >
      <div className="relative">
        <VehicleImage src={v.imageUrl} category={v.category} alt={v.name} className="aspect-[3/2] w-full" priority={priority} />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur">
          {CATEGORY_LABEL[v.category]}
        </span>
        {!v.isAvailable && (
          <span className="absolute right-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 text-xs font-semibold text-white">Unavailable</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold leading-snug text-ink">
            <Link href={`/vehicles/${v.id}${query}`} className="outline-none after:absolute after:inset-0 after:content-['']">
              {v.name}
            </Link>
          </h3>
          {v.shopRating ? (
            <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-ink">
              <Icon name="star" className="h-4 w-4 fill-amber-400 text-amber-400" />
              {v.shopRating.toFixed(1)}
            </span>
          ) : null}
        </div>
        <p className="mt-1 flex items-center gap-1 truncate text-sm text-slate-500">
          <Icon name="pin" className="h-3.5 w-3.5 shrink-0" />
          {v.shopName} · {v.shopCity}
        </p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <p>
            <span className="text-lg font-bold text-ink">{money(v.pricePerDay)}</span>
            <span className="text-sm text-slate-500"> /day</span>
          </p>
          {v.pricePerHour ? <p className="text-xs text-slate-500">{money(v.pricePerHour)}/hr</p> : null}
        </div>
      </div>
      <span className="pointer-events-none absolute inset-0 rounded-3xl ring-2 ring-transparent transition-[box-shadow] group-has-[a:focus-visible]:ring-brand" />
    </motion.article>
  );
}

export function VehicleCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white">
      <div className="skeleton aspect-[3/2] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-4 w-1/2" />
        <div className="skeleton h-6 w-1/3" />
      </div>
    </div>
  );
}
