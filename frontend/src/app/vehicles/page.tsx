"use client";

import { useEffect, useMemo, useState } from "react";
import CategoryBar, { CATEGORY_OPTIONS, CategoryFilter } from "@/components/CategoryBar";
import PageHeader from "@/components/PageHeader";
import VehicleTile, { TileVehicle } from "@/components/VehicleTile";
import { getShops } from "@/lib/api";

type Sort = "default" | "cheap" | "pricey";

export default function VehiclesPage() {
  const [items, setItems] = useState<TileVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [sort, setSort] = useState<Sort>("default");
  const [availableOnly, setAvailableOnly] = useState(false);

  useEffect(() => {
    let active = true;
    getShops().then((shops) => {
      if (!active) return;
      setItems(
        shops.flatMap((s) =>
          s.vehicles.map((v) => ({
            id: v.id,
            name: v.name,
            category: v.category,
            condition: v.condition,
            pricePerDay: v.pricePerDay,
            isAvailable: v.isAvailable,
            shopId: s.id,
            shopName: s.name,
            shopCity: s.city,
          }))
        )
      );
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    const c: Partial<Record<CategoryFilter, number>> = { all: items.length };
    for (const opt of CATEGORY_OPTIONS) {
      if (opt.value === "all") continue;
      c[opt.value] = items.filter((v) => v.category === opt.value).length;
    }
    return c;
  }, [items]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter(
      (v) =>
        (category === "all" || v.category === category) &&
        (!availableOnly || v.isAvailable) &&
        (!q || v.name.toLowerCase().includes(q) || v.shopName.toLowerCase().includes(q) || v.shopCity.toLowerCase().includes(q))
    );
    if (sort === "cheap") return [...list].sort((a, b) => a.pricePerDay - b.pricePerDay);
    if (sort === "pricey") return [...list].sort((a, b) => b.pricePerDay - a.pricePerDay);
    return list;
  }, [items, query, category, sort, availableOnly]);

  return (
    <main>
      <PageHeader
        eyebrow="Fleet"
        title={
          <>
            All <span className="text-brand">vehicles</span>
          </>
        }
      >
        <p className="font-display text-5xl font-medium">{loading ? "--" : items.length}</p>
        <p className="mt-1 text-sm text-slate-500">vehicles listed</p>
      </PageHeader>

      <section className="px-4 py-10 sm:px-6 lg:px-10">
        <label htmlFor="vq" className="sr-only">Search vehicles</label>
        <input
          id="vq"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by vehicle, shop or city"
          className="w-full rounded-2xl border border-line bg-white px-5 py-3.5 outline-none placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/20"
        />

        <div className="mt-5">
          <CategoryBar value={category} onChange={setCategory} counts={loading ? undefined : counts} />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl">{loading ? "Loading..." : `${visible.length} vehicles shown`}</h2>
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="h-4 w-4 accent-brand"
              />
              Available only
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              aria-label="Sort vehicles"
              className="rounded-full border border-line bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-brand"
            >
              <option value="default">Sort: Default</option>
              <option value="cheap">Price: low to high</option>
              <option value="pricey">Price: high to low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-200/70" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
            <p className="text-lg font-semibold">No vehicles match</p>
            <p className="mt-1 text-slate-500">Try another category or clear the search.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {visible.map((v) => (
              <VehicleTile key={v.id} v={v} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}