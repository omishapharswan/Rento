"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import Icon from "@/components/ui/Icon";
import Segmented from "@/components/ui/Segmented";
import { errorMessage } from "@/lib/api";
import { money } from "@/lib/format";
import { useDebounced } from "@/lib/hooks";
import { useShops } from "@/lib/queries";

const ShopsMap = dynamic(() => import("@/components/vehicles/ShopsMap"), {
  ssr: false,
  loading: () => <Skeleton className="h-[60vh] w-full rounded-3xl" />,
});

export default function ShopsPage() {
  const [view, setView] = useState<"list" | "map">("list");
  const [text, setText] = useState("");
  const [me, setMe] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const q = useDebounced(text.trim(), 350);
  const shops = useShops({ q, lat: me?.lat, lng: me?.lng });

  function locate() {
    if (!navigator.geolocation) return toast.error("Location is not supported in this browser");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setMe({ lat: p.coords.latitude, lng: p.coords.longitude });
        setLocating(false);
      },
      () => {
        toast.error("Could not get your location");
        setLocating(false);
      },
      { timeout: 10000 }
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rental shops"
        subtitle="Every shop here passed KYC and admin approval."
        actions={<Segmented label="View" value={view} onChange={setView} options={[{ value: "list", label: "List" }, { value: "map", label: "Map" }]} />}
      />
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <label htmlFor="shop-q" className="sr-only">Search shops or cities</label>
          <input
            id="shop-q"
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search shops or cities"
            className="h-11 w-full rounded-xl border border-line bg-white pl-11 pr-4 shadow-card outline-none focus:border-brand focus:ring-4 focus:ring-brand/12"
          />
        </div>
        <Button variant={me ? "primary" : "secondary"} onClick={me ? () => setMe(null) : locate} loading={locating}>
          {!locating && <Icon name="pin" className="h-4 w-4" />}
          {me ? "Near me (within 50 km) ✕" : "Near me"}
        </Button>
      </div>

      {shops.isError ? (
        <ErrorState message={errorMessage(shops.error)} onRetry={() => shops.refetch()} />
      ) : shops.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-44 rounded-3xl" />)}</div>
      ) : shops.data.length === 0 ? (
        <EmptyState icon="store" title="No shops found" body={me ? "No approved shops within 50 km. Try clearing ‘Near me’." : "Try a different search."} />
      ) : view === "map" ? (
        <ShopsMap shops={shops.data} me={me} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shops.data.map((s) => {
            const from = s.vehicles.length ? Math.min(...s.vehicles.map((v) => v.pricePerDay)) : null;
            return (
              <Link key={s.id} href={`/shops/${s.id}`} className="group rounded-3xl border border-line bg-white p-5 shadow-card transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-lift">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-lg font-bold text-brand">{s.name[0]}</span>
                  <span className="flex items-center gap-1 text-sm font-semibold text-ink">
                    <Icon name="star" className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {s.rating ? s.rating.toFixed(1) : "New"}
                    <span className="font-normal text-slate-500">({s.reviewCount})</span>
                  </span>
                </div>
                <h2 className="mt-4 text-lg group-hover:text-brand">{s.name}</h2>
                <p className="mt-0.5 truncate text-sm text-slate-600">{s.address}, {s.city}</p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-sm">
                  <span className="text-slate-600">{s.vehicles.length} vehicles{me ? ` · ${s.distanceKm} km` : ""}</span>
                  {from !== null && <span className="font-semibold text-ink">from {money(from)}/day</span>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
