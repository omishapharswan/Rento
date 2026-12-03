"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { getSuspiciousBookings, SuspiciousBooking } from "@/lib/admin";
import { errorMessage } from "@/lib/auth";

function fmt(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

function riskStyle(score: number) {
  if (score >= 0.7) return "bg-rose-50 text-rose-700";
  if (score >= 0.4) return "bg-amber-50 text-amber-700";
  return "bg-emerald-50 text-emerald-700";
}

export default function AdminPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [rows, setRows] = useState<SuspiciousBooking[]>([]);
  const [onlyFlagged, setOnlyFlagged] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role !== "admin") {
      router.replace("/");
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    getSuspiciousBookings(onlyFlagged)
      .then((data) => {
        if (active) setRows(data);
      })
      .catch((err) => {
        if (active) setError(errorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, user, router, onlyFlagged]);

  const flaggedCount = rows.filter((r) => r.isSuspicious).length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Admin: booking risk review</h1>
      <p className="mt-1 text-slate-500">Recent bookings scored by the suspicious-booking detector.</p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          {[
            { value: true, label: "Flagged only" },
            { value: false, label: "All recent" },
          ].map((o) => (
            <button
              key={o.label}
              onClick={() => setOnlyFlagged(o.value)}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                onlyFlagged === o.value ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        {!loading && (
          <p className="text-sm text-slate-600">
            <span className="font-semibold text-slate-900">{flaggedCount}</span> flagged of {rows.length} shown
          </p>
        )}
      </div>

      {error && <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      {loading || authLoading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-slate-200/70" />
      ) : rows.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-lg font-semibold text-slate-800">
            {onlyFlagged ? "No suspicious bookings found" : "No bookings yet"}
          </p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Booking</th>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Bookings (24h)</th>
                <th className="px-4 py-3">Risk</th>
                <th className="px-4 py-3">Model</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.bookingId}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{r.bookingId.slice(0, 8)}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{r.vehicleName}</td>
                  <td className="px-4 py-3 text-slate-700">&#8377;{r.totalAmount}</td>
                  <td className="px-4 py-3 text-slate-600">{fmt(r.createdAt)}</td>
                  <td className="px-4 py-3 text-slate-700">{r.userBookings24h}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${riskStyle(r.riskScore)}`}>
                      {Math.round(r.riskScore * 100)}%{r.isSuspicious ? " flagged" : ""}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {r.method === "isolation_forest" ? "Isolation Forest" : "Rules"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 text-xs text-slate-400">
        Scores come from an Isolation Forest trained on synthetic data, or simple rules if the model is not trained.
        A flag is a lead for manual review, not proof of fraud.
      </p>
    </main>
  );
}
