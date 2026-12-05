"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import CtaBand from "@/components/CtaBand";
import { CATEGORY_OPTIONS, CategoryFilter } from "@/components/CategoryBar";
import Icon from "@/components/Icon";
import RecommendedVehicles from "@/components/RecommendedVehicles";
import ShopCard from "@/components/ShopCard";
import { getShops } from "@/lib/api";
import { Shop, VehicleCategory } from "@/types";

const px = "px-4 sm:px-6 lg:px-10";

const bookingSteps = [
  "Find a shop",
  "Verify your ID once",
  "Pick dates and request",
  "Shop confirms",
  "Pay and ride",
];

export default function Home() {
  const router = useRouter();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  useEffect(() => {
    let active = true;
    getShops().then((data) => {
      if (active) {
        setShops(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  function go(coords?: { lat: number; lng: number }) {
    const p = new URLSearchParams();
    if (query.trim()) p.set("q", query.trim());
    if (category !== "all") p.set("category", category);
    if (coords) {
      p.set("lat", String(coords.lat));
      p.set("lng", String(coords.lng));
    }
    const qs = p.toString();
    router.push(qs ? `/shops?${qs}` : "/shops");
  }

  function locateAndGo() {
    if (!navigator.geolocation) {
      setLocationError("Location is not supported by this browser.");
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        go({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        setLocationError("Could not get your location. Please allow location access.");
        setLocating(false);
      },
      { timeout: 10000 }
    );
  }

  const top = [...shops].sort((a, b) => b.rating - a.rating).slice(0, 6);
  const vehicleCount = (c: VehicleCategory) =>
    shops.reduce((n, s) => n + s.vehicles.filter((v) => v.category === c).length, 0);

  const stats = [
    { label: "Rental shops", value: shops.length },
    { label: "Vehicles available", value: shops.reduce((n, s) => n + s.vehicles.filter((v) => v.isAvailable).length, 0) },
    { label: "Verified shops", value: shops.filter((s) => s.isVerified).length },
  ];

  return (
    <main>
      <section
        className={`bg-[radial-gradient(60rem_26rem_at_90%_-10%,#d9eee7,transparent_70%)] pb-12 pt-10 sm:pt-14 lg:pt-16 ${px}`}
      >
        <div className="grid items-center gap-10 xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
              <Icon name="pin" className="h-3.5 w-3.5" />
              Vehicle rentals near you
            </p>
            <h1 className="mt-5 text-4xl sm:text-5xl xl:text-[3.5rem]">
              <span className="block">Rent the right ride,</span>
              <span className="block text-brand">right where you are.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-slate-600 sm:text-lg">
              Compare prices, vehicle condition and ratings across every shop, then book after a one-time ID check.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                go();
              }}
              className="mt-8 rounded-2xl border border-line bg-white p-2.5 shadow-sm"
            >
              <div className="grid gap-2.5 md:grid-cols-[1fr_190px_auto]">
                <div className="relative">
                  <Icon
                    name="search"
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
                  />
                  <label htmlFor="q" className="sr-only">Shop or vehicle</label>
                  <input
                    id="q"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search a shop or vehicle, e.g. Activa, Thar"
                    className="h-12 w-full rounded-xl bg-slate-50 pl-11 pr-4 text-sm text-ink outline-none ring-1 ring-inset ring-line placeholder:text-slate-500 focus:bg-white focus:ring-2 focus:ring-brand"
                  />
                </div>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryFilter)}
                  aria-label="Category"
                  className="h-12 rounded-xl bg-slate-50 px-4 text-sm text-ink outline-none ring-1 ring-inset ring-line focus:bg-white focus:ring-2 focus:ring-brand"
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="h-12 rounded-xl bg-brand px-8 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
                >
                  Search
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-2 pb-1 pt-3 text-sm">
                <button
                  type="button"
                  onClick={locateAndGo}
                  disabled={locating}
                  className="inline-flex items-center gap-1.5 font-medium text-brand hover:underline disabled:opacity-60"
                >
                  <Icon name="pin" className="h-4 w-4" />
                  {locating ? "Locating..." : "Use my location"}
                </button>
                {locationError && <p className="text-red-700">{locationError}</p>}
              </div>
            </form>

            <dl className="mt-8 grid max-w-xl grid-cols-3 gap-3">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse rounded-xl border border-line bg-white px-4 py-3">
                  <dt className="mt-0.5 text-xs font-medium text-slate-600">{s.label}</dt>
                  <dd className="text-2xl font-semibold tabular-nums text-ink">{loading ? "--" : s.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <aside
            aria-label="How booking works"
            className="hidden rounded-2xl border border-line bg-white p-6 shadow-sm xl:block"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">How booking works</p>
            <h2 className="mt-2 text-xl">From search to ride</h2>
            <ol className="mt-5 space-y-4">
              {bookingSteps.map((s, i) => (
                <li key={s} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
                    {i + 1}
                  </span>
                  <span className="text-sm font-medium text-ink">{s}</span>
                </li>
              ))}
            </ol>
            <p className="mt-5 border-t border-line pt-4 text-xs text-slate-600">
              Payments run in test mode in this build.
            </p>
            <Link
              href="/how-it-works"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
            >
              See the full process
              <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </aside>
        </div>
      </section>

      <section className={`border-t border-line bg-white py-12 ${px}`}>
        <h2 className="text-2xl sm:text-3xl">Browse by type</h2>
        <p className="mt-1.5 text-slate-600">Pick a vehicle type to see the shops that offer it.</p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORY_OPTIONS.filter((c) => c.value !== "all").map((c) => (
            <Link
              key={c.value}
              href={`/shops?category=${c.value}`}
              className="group flex items-center justify-between rounded-xl border border-line bg-sand p-5 transition-colors hover:border-brand hover:bg-brand-soft"
            >
              <div>
                <p className="text-base font-semibold text-ink">{c.label}</p>
                <p className="mt-0.5 text-sm text-slate-600">
                  {loading ? "--" : vehicleCount(c.value as VehicleCategory)} vehicles
                </p>
              </div>
              <Icon
                name="arrowRight"
                className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
              />
            </Link>
          ))}
        </div>
      </section>

      <RecommendedVehicles />

      <section className={`border-t border-line py-12 ${px}`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl">Top rated shops</h2>
            <p className="mt-1.5 text-slate-600">Highest rated rental shops first.</p>
          </div>
          <Link
            href="/shops"
            className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-brand hover:text-brand"
          >
            View all shops
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-56 animate-pulse rounded-2xl bg-slate-200/70" />
            ))}
          </div>
        ) : top.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-lg font-semibold">No shops listed yet</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {top.map((shop) => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        )}
      </section>

      <CtaBand />
    </main>
  );
}