"use client";

import { useEffect, useState } from "react";
import ShopCard from "@/components/ShopCard";
import RecommendedVehicles from "@/components/RecommendedVehicles";
import { getShops } from "@/lib/api";
import { Shop, VehicleCategory } from "@/types";

type CategoryFilter = VehicleCategory | "all";

const categories: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "All vehicles" },
  { value: "bicycle", label: "Bicycles" },
  { value: "scooter", label: "Scooters" },
  { value: "bike", label: "Bikes" },
  { value: "car", label: "Cars" },
  { value: "suv", label: "SUVs" },
];

const steps = [
  { title: "Find nearby shops", text: "Allow location or search a city to see rental shops around you." },
  { title: "Compare vehicles", text: "See live availability, prices, condition and ratings in one place." },
  { title: "Book in minutes", text: "Pick your dates, verify your ID and get instant confirmation." },
];

export default function Home() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      getShops({
        q: query.trim() || undefined,
        category: category === "all" ? undefined : category,
        lat: coords?.lat,
        lng: coords?.lng,
      }).then((data) => {
        const q = query.trim().toLowerCase();
        const filtered = data.filter((s) => {
          const matchesQuery =
            !q || s.name.toLowerCase().includes(q) || s.vehicles.some((v) => v.name.toLowerCase().includes(q));
          const matchesCategory = category === "all" || s.vehicles.some((v) => v.category === category);
          return matchesQuery && matchesCategory;
        });
        setShops(coords ? filtered : [...filtered].sort((a, b) => b.rating - a.rating));
        setLoading(false);
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [query, category, coords]);

  function useMyLocation() {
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

  return (
    <main>
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-fuchsia-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 py-16 text-center sm:py-24">
          <span className="inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-100">
            Vehicle rentals, simplified
          </span>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Rent the right ride, right where you are
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-indigo-100">
            Discover nearby rental shops and see every vehicle with real prices, condition and ratings before you book.
          </p>

          <div className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-3 shadow-2xl sm:flex-row">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a shop or vehicle, e.g. Activa, Thar"
              className="w-full rounded-xl px-4 py-3 text-slate-900 outline-none placeholder:text-slate-400 focus:bg-slate-50"
            />
            <button
              onClick={useMyLocation}
              disabled={locating}
              className="whitespace-nowrap rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {locating ? "Locating..." : coords ? "Near me \u2713" : "Use my location"}
            </button>
          </div>
          {locationError && <p className="mt-3 text-sm text-rose-200">{locationError}</p>}
        </div>
      </section>

      <RecommendedVehicles />

      <section id="shops" className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {coords ? "Rental shops near you" : "Top rated rental shops"}
            </h2>
            <p className="mt-1 text-slate-500">
              {loading ? "Searching..." : `${shops.length} ${shops.length === 1 ? "shop" : "shops"} found`}
            </p>
          </div>
          {coords && (
            <button onClick={() => setCoords(null)} className="text-sm font-medium text-indigo-600 hover:underline">
              Clear location
            </button>
          )}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                category === c.value
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-600"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />
            ))}
          </div>
        ) : shops.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-lg font-semibold text-slate-800">No shops match your search</p>
            <p className="mt-1 text-slate-500">Try a different vehicle, category or clear the location filter.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shops.map((shop) => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        )}
      </section>

      <section id="how-it-works" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-2xl font-bold text-slate-900">How Rento works</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-slate-600">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}


