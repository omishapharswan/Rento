"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import CategoryBar, { CATEGORY_OPTIONS, CategoryFilter } from "@/components/CategoryBar";
import PageHeader from "@/components/PageHeader";
import ShopCard from "@/components/ShopCard";
import { getShops } from "@/lib/api";
import { Shop } from "@/types";

const ShopsMap = dynamic(() => import("@/components/ShopsMap"), {
  ssr: false,
  loading: () => <div className="h-[560px] animate-pulse rounded-2xl bg-slate-200/70" />,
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

  return (
    <main>
      <PageHeader
        eyebrow="Directory"
        title={
          <>
            Rental <span className="text-brand">shops</span>
          </>
        }
      >
        <p className="font-display text-5xl font-medium">{loading ? "--" : shops.length}</p>
        <p className="mt-1 text-sm text-slate-500">shops match</p>
      </PageHeader>

      <section className="px-4 py-10 sm:px-6 lg:px-10">
        <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
          <div>
            <label htmlFor="q" className="sr-only">Search shops or vehicles</label>
            <input
              id="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a shop or vehicle, e.g. Activa, Thar"
              className="w-full rounded-2xl border border-line bg-white px-5 py-3.5 outline-none placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <button
            onClick={locateMe}
            disabled={locating}
            className={`rounded-2xl border px-6 py-3.5 text-sm font-medium transition-colors disabled:opacity-60 ${
              coords
                ? "border-brand bg-brand text-white hover:bg-brand-dark"
                : "border-line bg-white text-slate-700 hover:border-brand hover:text-brand"
            }`}
          >
            {locating ? "Locating..." : coords ? "Nearest first (clear)" : "Sort by distance from me"}
          </button>
        </div>
        {locationError && <p className="mt-3 text-sm text-red-700">{locationError}</p>}

        <div className="mt-5">
          <CategoryBar value={category} onChange={setCategory} counts={loading ? undefined : counts} />
        </div>

        <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl">{loading ? "Searching..." : `${visible.length} shops listed`}</h2>
            <p className="mt-1 text-sm text-slate-500">{coords ? "Nearest first" : "Highest rated first"}</p>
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
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  setCoords(null);
                }}
                className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-brand hover:text-brand"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {loading ? (
          view === "map" ? (
            <div className="mt-6 h-[560px] animate-pulse rounded-2xl bg-slate-200/70" />
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-60 animate-pulse rounded-2xl bg-slate-200/70" />
              ))}
            </div>
          )
        ) : visible.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
            <p className="text-lg font-semibold">No shops match</p>
            <p className="mt-1 text-slate-500">Try a different vehicle, category or reset the filters.</p>
          </div>
        ) : view === "map" ? (
          <div className="mt-6">
            <ShopsMap shops={visible} me={coords} />
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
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
    <Suspense fallback={<main className="px-4 py-16 text-sm text-slate-500 sm:px-6 lg:px-10">Loading...</main>}>
      <ShopsView />
    </Suspense>
  );
}