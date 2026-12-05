"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import CategoryBar, { CATEGORY_OPTIONS, CategoryFilter } from "@/components/CategoryBar";
import Icon from "@/components/Icon";
import PageHeader from "@/components/PageHeader";
import ShopCard from "@/components/ShopCard";
import { getShops } from "@/lib/api";
import { Shop } from "@/types";

const ShopsMap = dynamic(() => import("@/components/ShopsMap"), {
  ssr: false,
  loading: () => <div className="h-[68vh] min-h-[460px] animate-pulse rounded-2xl bg-slate-200/70" />,
});

const VALID = CATEGORY_OPTIONS.map((c) => c.value);

function ShopsView() {
  const sp = useSearchParams();
  const startCategory = sp.get("category") as CategoryFilter | null;

  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(sp.get("q") ?? "");
  const [category, setCategory] = useState<CategoryFilter>(
    startCategory && VALID.includes(startCategory) ? startCategory : "all"
  );
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(() => {
    const lat = parseFloat(sp.get("lat") ?? "");
    const lng = parseFloat(sp.get("lng") ?? "");
    return isNaN(lat) || isNaN(lng) ? null : { lat, lng };
  });
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [view, setView] = useState<"list" | "map">("list");

  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = setTimeout(() => {
      getShops({ q: query.trim() || undefined, lat: coords?.lat, lng: coords?.lng }).then((data) => {
        if (!active) return;
        const q = query.trim().toLowerCase();
        const filtered = data.filter(
          (s) => !q || s.name.toLowerCase().includes(q) || s.vehicles.some((v) => v.name.toLowerCase().includes(q))
        );
        setShops(coords ? filtered : [...filtered].sort((a, b) => b.rating - a.rating));
        setLoading(false);
      });
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, coords]);

  const counts = useMemo(() => {
    const c: Partial<Record<CategoryFilter, number>> = { all: shops.length };
    for (const opt of CATEGORY_OPTIONS) {
      if (opt.value === "all") continue;
      c[opt.value] = shops.filter((s) => s.vehicles.some((v) => v.category === opt.value)).length;
    }
    return c;
  }, [shops]);

  const visible = category === "all" ? shops : shops.filter((s) => s.vehicles.some((v) => v.category === category));

  function locateMe() {
    if (coords) {
      setCoords(null);
      return;
    }
    if (!navigator.geolocation) {
      setLocationError("Location is not supported by this browser.");
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        setLocationError("Could not get your location. Please allow location access.");
        setLocating(false);
      },
      { timeout: 10000 }
    );
  }

  const filtered = query.trim() !== "" || category !== "all" || coords !== null;

  const availableVehicles = visible.reduce((n, s) => n + s.vehicles.filter((v) => v.isAvailable).length, 0);
  const verifiedShops = visible.filter((s) => s.isVerified).length;
  const allPrices = visible.flatMap((s) => s.vehicles.map((v) => v.pricePerDay));
  const lowestPrice = allPrices.length ? Math.min(...allPrices) : null;
  const kpis = [
    { label: "Shops match", value: loading ? "--" : String(visible.length) },
    { label: "Vehicles available", value: loading ? "--" : String(availableVehicles) },
    { label: "Verified shops", value: loading ? "--" : String(verifiedShops) },
    { label: "Lowest price per day", value: loading || lowestPrice === null ? "--" : "\u20B9" + lowestPrice },
  ];

  return (
    <main>
      <PageHeader
        eyebrow="Directory"
        title={
          <>
            Rental <span className="text-brand">shops</span>
          </>
        }
      />

      <section className="px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="rounded-2xl border border-line bg-white p-3 shadow-sm sm:p-4">
          <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
            <div className="relative">
              <Icon
                name="search"
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
              />
              <label htmlFor="q" className="sr-only">Search shops or vehicles</label>
              <input
                id="q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search a shop or vehicle, e.g. Activa, Thar"
                className="h-12 w-full rounded-xl bg-slate-50 pl-11 pr-4 text-sm text-ink outline-none ring-1 ring-inset ring-line placeholder:text-slate-500 focus:bg-white focus:ring-2 focus:ring-brand"
              />
            </div>
            <button
              type="button"
              onClick={locateMe}
              disabled={locating}
              className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-medium transition-colors disabled:opacity-60 ${
                coords
                  ? "border-brand bg-brand text-white hover:bg-brand-dark"
                  : "border-line bg-white text-slate-700 hover:border-brand hover:text-brand"
              }`}
            >
              <Icon name="pin" className="h-4 w-4" />
              {locating ? "Locating..." : coords ? "Nearest first (clear)" : "Sort by distance from me"}
            </button>
          </div>
          {locationError && <p className="mt-3 text-sm text-red-700">{locationError}</p>}

          <div className="mt-3">
            <CategoryBar value={category} onChange={setCategory} counts={loading ? undefined : counts} />
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="bg-white px-5 py-4">
              <dt className="text-sm text-slate-600">{k.label}</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-ink">{k.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl">{loading ? "Searching..." : "Results"}</h2>
            <p className="mt-0.5 text-sm text-slate-600">{coords ? "Nearest first" : "Highest rated first"}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div role="group" aria-label="Result view" className="grid grid-cols-2 gap-1 rounded-full border border-line bg-white p-1">
              {(["list", "map"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={`rounded-full px-5 py-1.5 text-sm font-medium capitalize transition-colors ${
                    view === v ? "bg-brand text-white" : "text-slate-700 hover:text-brand"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
            {filtered && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  setCoords(null);
                }}
                className="rounded-full border border-line bg-white px-5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-brand hover:text-brand"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {loading ? (
          view === "map" ? (
            <div className="mt-5 h-[68vh] min-h-[460px] animate-pulse rounded-2xl bg-slate-200/70" />
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-56 animate-pulse rounded-2xl bg-slate-200/70" />
              ))}
            </div>
          )
        ) : visible.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-lg font-semibold">No shops match</p>
            <p className="mt-1 text-sm text-slate-600">Try a different vehicle, category or reset the filters.</p>
          </div>
        ) : view === "map" ? (
          <div className="mt-5">
            <ShopsMap shops={visible} me={coords} />
          </div>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {visible.map((shop) => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default function ShopsPage() {
  return (
    <Suspense fallback={<main className="px-4 py-16 text-sm text-slate-600 sm:px-6 lg:px-10">Loading...</main>}>
      <ShopsView />
    </Suspense>
  );
}