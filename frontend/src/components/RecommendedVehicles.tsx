"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { getRecommendations, RecommendedVehicle } from "@/lib/recommendations";

const conditionStyle: Record<string, string> = {
  excellent: "bg-emerald-50 text-emerald-700",
  good: "bg-sky-50 text-sky-700",
  fair: "bg-amber-50 text-amber-700",
  needs_service: "bg-rose-50 text-rose-700",
};

export default function RecommendedVehicles() {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<RecommendedVehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    let active = true;
    setLoading(true);
    getRecommendations(Boolean(user), 6).then((data) => {
      if (active) {
        setItems(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  if (!loading && items.length === 0) return null;

  const personalised = items[0]?.method === "hybrid";

  return (
    <section className="mx-auto max-w-6xl px-4 pt-12">
      <h2 className="text-2xl font-bold text-slate-900">{personalised ? "Picked for you" : "Most booked vehicles"}</h2>
      <p className="mt-1 text-slate-500">
        {personalised
          ? "Based on vehicles you have booked and what other renters choose."
          : "The vehicles renters book most."}
      </p>

      {loading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((v) => (
            <Link
              key={v.id}
              href={`/shops/${v.shopId}`}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600">{v.name}</h3>
                  <p className="text-sm text-slate-500">
                    {v.shopName}, {v.shopCity}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${conditionStyle[v.condition] ?? ""}`}>
                  {v.condition.replace("_", " ")}
                </span>
              </div>
              <div className="mt-4 flex items-end justify-between">
                <p className="text-slate-900">
                  <span className="text-lg font-bold">&#8377;{v.pricePerDay}</span>
                  <span className="text-sm text-slate-500"> /day</span>
                </p>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-700">
                  {v.category}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
