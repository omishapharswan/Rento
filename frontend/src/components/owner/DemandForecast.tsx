"use client";

import { useMemo } from "react";
import { Skeleton } from "@/components/ui/Feedback";
import { useForecast } from "@/lib/queries";

function label(day: string) {
  return new Date(`${day}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
}

/** 14-day demand index from the gradient boosting model (or seasonal rules when it is not trained). */
export default function DemandForecast({ shopId }: { shopId: string }) {
  const forecast = useForecast(shopId);
  const days = useMemo(() => {
    const totals = new Map<string, number>();
    for (const p of forecast.data ?? []) totals.set(p.day, (totals.get(p.day) ?? 0) + p.expectedBookings);
    return Array.from(totals, ([day, total]) => ({ day, total })).sort((a, b) => a.day.localeCompare(b.day));
  }, [forecast.data]);

  if (forecast.isPending) return <Skeleton className="h-64 rounded-3xl" />;
  if (!days.length) return null;

  const max = Math.max(...days.map((d) => d.total), 0.01);
  const avg = days.reduce((s, d) => s + d.total, 0) / days.length;
  const busiest = days.reduce((a, b) => (b.total > a.total ? b : a));

  return (
    <section className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg">Demand outlook</h2>
          <p className="text-sm text-slate-600">Expected demand for your vehicle types, next 14 days.</p>
        </div>
        <p className="text-sm text-slate-600">Busiest: <span className="font-semibold text-ink">{label(busiest.day)}</span></p>
      </div>
      <div className="mt-5 flex h-32 items-end gap-1 sm:gap-1.5" role="img" aria-label={`Demand forecast. Busiest day ${label(busiest.day)}.`}>
        {days.map((d) => (
          <div key={d.day} className="flex h-full flex-1 flex-col justify-end" title={`${label(d.day)}: ${d.total.toFixed(1)}`}>
            <div
              className={`w-full rounded-t-md transition-[height] duration-700 ${d.total >= avg * 1.15 ? "bg-brand" : d.total <= avg * 0.85 ? "bg-slate-200" : "bg-brand-200"}`}
              style={{ height: `${Math.max(6, (d.total / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1 sm:gap-1.5" aria-hidden="true">
        {days.map((d, i) => (
          <span key={d.day} className={`flex-1 text-center text-[10px] text-slate-400 ${i % 2 ? "hidden sm:block" : ""}`}>{label(d.day).split(" ")[0]}</span>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-500">
        {forecast.data?.[0]?.method === "gradient_boosting" ? "Gradient boosting model trained on synthetic demand data." : "Seasonal rules (model not trained)."} Relative index, not exact bookings.
      </p>
    </section>
  );
}
