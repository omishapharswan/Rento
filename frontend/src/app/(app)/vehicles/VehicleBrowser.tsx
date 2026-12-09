"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import Icon from "@/components/ui/Icon";
import Pagination from "@/components/ui/Pagination";
import SmartSearch from "@/components/vehicles/SmartSearch";
import VehicleCard, { VehicleCardSkeleton } from "@/components/vehicles/VehicleCard";
import { errorMessage, type VehicleQuery } from "@/lib/api";
import { CATEGORIES, CATEGORY_LABEL } from "@/lib/format";
import { useDebounced } from "@/lib/hooks";
import { useCities, useRecommendations, useVehicles } from "@/lib/queries";
import type { SmartFilters, VehicleCategory } from "@/lib/types";

const PAGE_SIZE = 12;
const PRICES = [300, 500, 1000, 2000, 5000];
type Sort = NonNullable<VehicleQuery["sort"]>;
const SORTS: { value: Sort; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated shops" },
  { value: "newest", label: "Newest" },
];

const selectClass =
  "h-11 rounded-xl border border-line bg-white pl-3.5 pr-9 text-sm font-medium text-ink shadow-card outline-none transition-colors hover:border-slate-300 focus:border-brand focus:ring-4 focus:ring-brand/12 appearance-none bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23637570' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")] bg-[length:16px] bg-[right_12px_center] bg-no-repeat";

export default function VehicleBrowser() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const cities = useCities();

  const category = (params.get("type") as VehicleCategory | null) ?? undefined;
  const city = params.get("city") ?? "";
  const maxPrice = Number(params.get("max")) || undefined;
  const sort = (params.get("sort") as Sort | null) ?? "recommended";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const availableOnly = params.get("available") === "1";
  const [text, setText] = useState(params.get("q") ?? "");
  const q = useDebounced(text.trim(), 350);

  function update(next: Record<string, string | number | undefined | null>, resetPage = true) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v === undefined || v === null || v === "") sp.delete(k);
      else sp.set(k, String(v));
    }
    if (resetPage && !("page" in next)) sp.delete("page");
    router.replace(`${pathname}${sp.size ? `?${sp}` : ""}`, { scroll: false });
  }

  useEffect(() => {
    if ((params.get("q") ?? "") !== q) update({ q });
    // only react to the debounced text
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const query: VehicleQuery = { q: params.get("q") ?? undefined, category, city, maxPrice, sort, page, pageSize: PAGE_SIZE, availableOnly };
  const vehicles = useVehicles(query);
  const filtered = !!(category || city || maxPrice || params.get("q") || availableOnly);
  const recs = useRecommendations(true);

  function applySmart(f: SmartFilters) {
    setText("");
    update({ type: f.category, city: f.city, max: f.maxPrice, q: null, days: f.days, hours: f.hours });
  }

  const days = Number(params.get("days")) || undefined;
  const hours = Number(params.get("hours")) || undefined;
  const linkSuffix = days ? `?days=${days}` : hours ? `?hours=${hours}` : "";

  return (
    <div className="space-y-6">
      <PageHeader title="Find your ride" subtitle="Scooters, motorbikes, cars and cycles from verified local shops." />
      <SmartSearch onApply={applySmart} />

      <div className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <label htmlFor="vehicle-q" className="sr-only">Search by vehicle, brand or shop</label>
            <input
              id="vehicle-q"
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Search by vehicle, brand or shop"
              className="h-11 w-full rounded-xl border border-line bg-white pl-11 pr-4 text-ink shadow-card outline-none transition-colors placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/12"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex">
            <select aria-label="City" value={city} onChange={(e) => update({ city: e.target.value })} className={selectClass}>
              <option value="">All cities</option>
              {(cities.data ?? []).map((c) => <option key={c} value={c}>{c}</option>)}
              {city && !cities.data?.includes(city) && <option value={city}>{city}</option>}
            </select>
            <select aria-label="Maximum price per day" value={maxPrice ?? ""} onChange={(e) => update({ max: e.target.value })} className={selectClass}>
              <option value="">Any price</option>
              {PRICES.map((p) => <option key={p} value={p}>Under ₹{p.toLocaleString("en-IN")}</option>)}
              {maxPrice && !PRICES.includes(maxPrice) && <option value={maxPrice}>Under ₹{maxPrice.toLocaleString("en-IN")}</option>}
            </select>
            <select aria-label="Sort by" value={sort} onChange={(e) => update({ sort: e.target.value === "recommended" ? null : e.target.value })} className={`${selectClass} col-span-2 sm:col-span-1`}>
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {[undefined, ...CATEGORIES].map((c) => {
            const active = category === c;
            return (
              <button
                key={c ?? "all"}
                type="button"
                aria-pressed={active}
                onClick={() => update({ type: c })}
                className={`h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors ${active ? "border-brand bg-brand text-white" : "border-line bg-white text-slate-700 hover:border-slate-300"}`}
              >
                {c ? CATEGORY_LABEL[c] : "All types"}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={availableOnly}
            onClick={() => update({ available: availableOnly ? null : 1 })}
            className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-colors ${availableOnly ? "border-emerald-600 bg-emerald-50 text-emerald-800" : "border-line bg-white text-slate-700 hover:border-slate-300"}`}
          >
            {availableOnly && <Icon name="check" className="h-4 w-4" strokeWidth={2.4} />}
            Available now
          </button>
          {filtered && (
            <button type="button" onClick={() => { setText(""); router.replace(pathname, { scroll: false }); }} className="h-11 shrink-0 rounded-full px-4 text-sm font-semibold text-brand hover:bg-brand-soft">
              Clear all
            </button>
          )}
        </div>
      </div>

      {!filtered && page === 1 && (recs.data?.length ?? 0) > 0 && (
        <section aria-labelledby="recs">
          <h2 id="recs" className="text-lg">Picked for you</h2>
          <div className="no-scrollbar -mx-4 mt-3 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
            {recs.data!.map((v) => (
              <div key={v.id} className="w-64 shrink-0 snap-start">
                <VehicleCard v={{ ...v, shopRating: undefined }} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="results" aria-busy={vehicles.isFetching}>
        <div className="flex items-baseline justify-between">
          <h2 id="results" className="text-lg">{filtered ? "Matching vehicles" : "All vehicles"}</h2>
          {vehicles.data && <p className="text-sm text-slate-500" aria-live="polite">{vehicles.data.total} found</p>}
        </div>
        {vehicles.isError ? (
          <div className="mt-4"><ErrorState message={errorMessage(vehicles.error)} onRetry={() => vehicles.refetch()} /></div>
        ) : vehicles.isPending ? (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => <VehicleCardSkeleton key={i} />)}
          </div>
        ) : vehicles.data.items.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No vehicles match"
              body="Try another city, a higher price or a different vehicle type."
              action={<Button variant="secondary" onClick={() => { setText(""); router.replace(pathname); }}>Clear filters</Button>}
            />
          </div>
        ) : (
          <>
            <div className={`mt-4 grid gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${vehicles.isPlaceholderData ? "opacity-60" : ""}`}>
              {vehicles.data.items.map((v, i) => (
                <VehicleCard key={v.id} v={v} priority={i < 3} query={linkSuffix} />
              ))}
            </div>
            <Pagination page={page} pageSize={PAGE_SIZE} total={vehicles.data.total} busy={vehicles.isFetching} onChange={(p) => { update({ page: p }, false); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
          </>
        )}
      </section>
    </div>
  );
}
