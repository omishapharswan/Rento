"use client";

import { useEffect, useMemo, useState } from "react";
import { DemandPoint, getShopForecast } from "@/lib/forecast";

function label(day: string) {
  return new Date(`${day}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
}

export default function DemandForecast({ shopId }: { shopId: string }) {
  const [points, setPoints] = useState<DemandPoint[] | null>(null);

  useEffect(() => {
    let active = true;
    getShopForecast(shopId, 14).then((data) => {
      if (active) setPoints(data);
    });
    return () => {
      active = false;
    };
  }, [shopId]);

  const days = useMemo(() => {
    const totals = new Map<string, number>();
    for (const p of points ?? []) {
      totals.set(p.day, (totals.get(p.day) ?? 0) + p.expectedBookings);
    }
    return Array.from(totals, ([day, total]) => ({ day, total })).sort((a, b) => a.day.localeCompare(b.day));
  }, [points]);

  if (points === null) {
    return <div className="mt-10 h-48 animate-pulse rounded-2xl bg-slate-200/70" />;
  }
  if (days.length === 0) return null;

  const max = Math.max(...days.map((d) => d.total), 0.01);
  const average = days.reduce((sum, d) => sum + d.total, 0) / days.length;
  const busiest = days.reduce((a, b) => (b.total > a.total ? b : a));
  const trained = points[0]?.method === "gradient_boosting";

  function color(total: number) {
    if (total >= average * 1.2) return "bg-indigo-600";
    if (total <= average * 0.8) return "bg-slate-300";
    return "bg-indigo-300";
  }

  return (
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Demand outlook</h2>
          <p className="text-sm text-slate-500">Expected booking demand for your vehicle types, next 14 days.</p>
        </div>
        <p className="text-sm text-slate-600">
          Busiest day: <span className="font-semibold text-slate-900">{label(busiest.day)}</span>
        </p>
      </div>

      <div className="mt-5 flex h-36 items-end gap-1.5">
        {days.map((d) => (
          <div
            key={d.day}
            className="flex h-full flex-1 flex-col justify-end"
            title={`${label(d.day)}: ${d.total.toFixed(1)} expected`}
          >
            <div
              className={`w-full rounded-t-md ${color(d.total)}`}
              style={{ height: `${Math.max(4, (d.total / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-1.5">
        {days.map((d) => (
          <span key={d.day} className="flex-1 text-center text-[10px] text-slate-400">
            {label(d.day)}
          </span>
        ))}
      </div>

      <p className="mt-4 text-xs text-slate-400">
        {trained
          ? "Forecast from a gradient boosting model trained on synthetic demand data. Values are a relative demand index, not real booking counts."
          : "Forecast from seasonal rules because the demand model has not been trained. Values are a relative demand index, not real booking counts."}
      </p>
    </section>
  );
}
