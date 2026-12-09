"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import Segmented from "@/components/ui/Segmented";
import { api, errorMessage } from "@/lib/api";
import { dateTime, money } from "@/lib/format";

interface Suspicious {
  bookingId: string;
  vehicleName: string;
  totalAmount: number;
  createdAt: string;
  userBookings24h: number;
  riskScore: number;
  isSuspicious: boolean;
  method: "isolation_forest" | "rules";
}

function tone(score: number) {
  if (score >= 0.7) return "bg-rose-50 text-rose-700 ring-rose-200";
  if (score >= 0.4) return "bg-amber-50 text-amber-800 ring-amber-200";
  return "bg-emerald-50 text-emerald-700 ring-emerald-200";
}

export default function RiskPage() {
  const [mode, setMode] = useState<"flagged" | "all">("flagged");
  const rows = useQuery({
    queryKey: ["admin", "risk", mode],
    queryFn: async () => (await api.get<Suspicious[]>("/admin/suspicious-bookings", { params: { only_flagged: mode === "flagged", limit: 200 } })).data,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Risk review"
        subtitle="Recent bookings scored by the anomaly detector. A flag is a lead for review, not proof of fraud."
        actions={<Segmented label="Show" value={mode} onChange={setMode} options={[{ value: "flagged", label: "Flagged" }, { value: "all", label: "All recent" }]} />}
      />
      {rows.isError ? (
        <ErrorState message={errorMessage(rows.error)} onRetry={() => rows.refetch()} />
      ) : rows.isPending ? (
        <Skeleton className="h-80 rounded-3xl" />
      ) : rows.data.length === 0 ? (
        <EmptyState icon="shield" title={mode === "flagged" ? "Nothing suspicious" : "No bookings yet"} body="The detector found no unusual booking patterns." />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {rows.data.slice(0, 40).map((r) => (
            <li key={r.bookingId} className="flex min-w-0 items-center gap-4 rounded-3xl border border-line bg-white p-4 shadow-card">
              <span className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl text-sm font-bold ring-1 ring-inset ${tone(r.riskScore)}`}>
                {Math.round(r.riskScore * 100)}
                <span className="text-[9px] font-semibold uppercase">risk</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{r.vehicleName}</p>
                <p className="text-sm text-slate-600">{money(r.totalAmount)} · {r.userBookings24h} bookings by this user in 24h</p>
                <p className="text-xs text-slate-500">{dateTime(r.createdAt)} · {r.method === "isolation_forest" ? "Isolation Forest" : "Rules"}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
