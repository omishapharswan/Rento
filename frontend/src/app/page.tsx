"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import CtaBand from "@/components/CtaBand";
import { CATEGORY_OPTIONS, CategoryFilter } from "@/components/CategoryBar";
import RecommendedVehicles from "@/components/RecommendedVehicles";
import ShopCard from "@/components/ShopCard";
import { getShops } from "@/lib/api";
import { Shop, VehicleCategory } from "@/types";

const px = "px-4 sm:px-6 lg:px-10";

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
      <section className={`pb-14 pt-14 lg:pt-20 ${px}`}>
        <p className="text-sm font-medium text-brand">Vehicle rentals near you</p>
        <h1 className="mt-3 text-[clamp(2.5rem,6.2vw,6rem)]">
          <span className="block">Rent the right ride,</span>
          <span className="block text-brand">right where you are.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-slate-600">
          Compare prices, vehicle condition and ratings across every shop, then book after a one-time ID check.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
          className="mt-10 rounded-3xl border border-line bg-white p-3 shadow-sm"
        >
          <div className="grid gap-3 lg:grid-cols-[1fr_220px_auto]">
            <label htmlFor="q" className="sr-only">Shop or vehicle</label>
            <input
              id="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a shop or vehicle, e.g. Activa, Thar"
              className="rounded-2xl bg-sand px-5 py-4 text-ink outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-brand/30"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryFilter)}
              aria-label="Category"
              className="rounded-2xl bg-sand px-5 py-4 text-ink outline-none focus:ring-2 focus:ring-brand/30"
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-2xl bg-brand px-10 py-4 font-semibold text-white transition-colors hover:bg-brand-dark"
            >
              Search
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-4 px-3 pb-2 pt-3 text-sm">
            <button
              type="button"
              onClick={locateAndGo}
              disabled={locating}
              className="font-medium text-brand hover:underline disabled:opacity-60"
            >
              {locating ? "Locating..." : "Use my location"}
            </button>
            {locationError && <p className="text-red-700">{locationError}</p>}
          </div>
        </form>

        <dl className="mt-10 grid max-w-2xl grid-cols-3 gap-6">
          {stats.map((s) => (
            <div key={s.label}>
              <dd className="font-display text-4xl font-medium">{loading ? "--" : s.value}</dd>
              <dt className="mt-1 text-sm text-slate-500">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className={`border-t border-line bg-white py-14 ${px}`}>
        <h2 className="text-3xl sm:text-4xl">Browse by type</h2>
        <p className="mt-2 text-slate-500">Pick a vehicle type to see the shops that offer it.</p>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORY_OPTIONS.filter((c) => c.value !== "all").map((c) => (
            <Link
              key={c.value}
              href={`/shops?category=${c.value}`}
              className="rounded-2xl border border-line bg-sand p-6 transition-colors hover:border-brand"
            >
              <p className="text-lg font-semibold text-ink">{c.label}</p>
              <p className="mt-1 text-sm text-slate-500">
                {loading ? "--" : vehicleCount(c.value as VehicleCategory)} vehicles
              </p>
            </Link>
          ))}
        </div>
      </section>

      <RecommendedVehicles />

      <section className={`border-t border-line py-14 ${px}`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl sm:text-4xl">Top rated shops</h2>
            <p className="mt-2 text-slate-500">Highest rated rental shops first.</p>
          </div>
          <Link
            href="/shops"
            className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-brand hover:text-brand"
          >
            View all shops
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-60 animate-pulse rounded-2xl bg-slate-200/70" />
            ))}
          </div>
        ) : top.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-lg font-semibold">No shops listed yet</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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