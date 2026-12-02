"use client";

import { useEffect, useMemo, useState } from "react";
import ShopCard from "@/components/ShopCard";
import { getShops } from "@/lib/api";
import { Shop, VehicleCategory } from "@/types";

const categories: (VehicleCategory | "all")[] = ["all", "bicycle", "scooter", "bike", "car", "suv"];

export default function Home() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<VehicleCategory | "all">("all");

  useEffect(() => {
    getShops().then((data) => {
      setShops(data);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shops
      .filter((s) => {
        const matchesQuery =
          !q || s.name.toLowerCase().includes(q) || s.vehicles.some((v) => v.name.toLowerCase().includes(q));
        const matchesCategory = category === "all" || s.vehicles.some((v) => v.category === category);
        return matchesQuery && matchesCategory;
      })
      .sort((a, b) => b.rating - a.rating);
  }, [shops, query, category]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900">Rento</h1>
      <p className="mt-1 text-gray-600">Find vehicles from rental shops near you.</p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a shop or vehicle"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 outline-none focus:border-blue-500"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as VehicleCategory | "all")}
          className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === "all" ? "All vehicles" : c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="mt-8 text-gray-500">Loading shops...</p>
      ) : filtered.length === 0 ? (
        <p className="mt-8 text-gray-500">No shops match your search.</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {filtered.map((shop) => (
            <ShopCard key={shop.id} shop={shop} />
          ))}
        </div>
      )}
    </main>
  );
}
