"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import VehicleTile from "@/components/VehicleTile";
import { getRecommendations, RecommendedVehicle } from "@/lib/recommendations";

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
    <section className="px-4 py-14 sm:px-6 lg:px-10">
      <h2 className="text-3xl sm:text-4xl">{personalised ? "Picked for you" : "Most booked vehicles"}</h2>
      <p className="mt-2 text-slate-500">
        {personalised
          ? "Based on vehicles you have booked and what other renters choose."
          : "The vehicles renters book most."}
      </p>

      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((v) => (
            <VehicleTile key={v.id} v={v} />
          ))}
        </div>
      )}
    </section>
  );
}