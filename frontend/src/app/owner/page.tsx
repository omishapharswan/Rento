"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { errorMessage } from "@/lib/auth";
import { Booking, BookingStatus } from "@/lib/bookings";
import { decideBooking, getMyShops, getShopBookings } from "@/lib/owner";
import VehicleManager from "@/components/VehicleManager";
import DemandForecast from "@/components/DemandForecast";
import { Shop } from "@/types";

const statusStyle: Record<BookingStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-emerald-50 text-emerald-700",
  rejected: "bg-rose-50 text-rose-700",
  cancelled: "bg-slate-100 text-slate-600",
  completed: "bg-indigo-50 text-indigo-700",
};

function fmt(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function OwnerDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [shops, setShops] = useState<Shop[]>([]);
  const [shopId, setShopId] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role === "user") {
      router.replace("/");
      return;
    }
    getMyShops()
      .then((data) => {
        setShops(data);
        if (data.length) setShopId(data[0].id);
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  const loadBookings = useCallback(async (id: string) => {
    try {
      setBookings(await getShopBookings(id));
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    if (shopId) loadBookings(shopId);
  }, [shopId, loadBookings]);

  async function onDecision(id: string, action: "accept" | "reject") {
    setError("");
    try {
      await decideBooking(id, action);
      await loadBookings(shopId);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const pending = bookings.filter((b) => b.status === "pending").length;
  const confirmed = bookings.filter((b) => b.status === "confirmed").length;
  const revenue = bookings
    .filter((b) => b.status === "confirmed" || b.status === "completed")
    .reduce((sum, b) => sum + b.totalAmount, 0);
  const activeShop = shops.find((s) => s.id === shopId);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Owner dashboard</h1>
      <p className="mt-1 text-slate-500">Manage your shop, vehicles and booking requests.</p>

      {error && <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      {loading || authLoading ? (
        <div className="mt-6 h-40 animate-pulse rounded-2xl bg-slate-200/70" />
      ) : shops.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-lg font-semibold text-slate-800">You have not registered a shop yet</p>
          <Link href="/owner/shops/new" className="mt-4 inline-block rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700">Register your shop</Link>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <label htmlFor="shop" className="text-sm font-medium text-slate-700">Shop</label>
            <select
              id="shop"
              value={shopId}
              onChange={(e) => setShopId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              {shops.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            {activeShop && (
              <Link href={`/shops/${activeShop.id}`} className="text-sm font-medium text-indigo-600 hover:underline">
                View public page
              </Link>
            )}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Pending requests</p>
              <p className="mt-1 text-3xl font-bold text-amber-600">{pending}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Confirmed bookings</p>
              <p className="mt-1 text-3xl font-bold text-emerald-600">{confirmed}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Booked revenue</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">&#8377;{revenue}</p>
            </div>
          </div>

          {activeShop && <DemandForecast key={`forecast-${activeShop.id}`} shopId={activeShop.id} />}

          {activeShop && <VehicleManager key={`vehicles-${activeShop.id}`} shop={activeShop} />}

          <Link href="/owner/shops/new" className="mt-8 inline-block text-sm font-medium text-indigo-600 hover:underline">+ Register another shop</Link>

          <h2 className="mt-10 text-xl font-semibold text-slate-900">Booking requests</h2>
          {bookings.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
              No bookings for this shop yet.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {bookings.map((b) => (
                <div key={b.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900">{b.vehicleName}</h3>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyle[b.status]}`}>
                        {b.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {fmt(b.startTime)} &rarr; {fmt(b.endTime)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-lg font-bold text-slate-900">&#8377;{b.totalAmount}</p>
                    {b.status === "pending" && (
                      <>
                        <button
                          onClick={() => onDecision(b.id, "accept")}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => onDecision(b.id, "reject")}
                          className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}



