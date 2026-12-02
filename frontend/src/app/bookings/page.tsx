"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Booking, BookingStatus, cancelBooking, getMyBookings } from "@/lib/bookings";
import { errorMessage } from "@/lib/auth";
import PayButton from "@/components/PayButton";
import { getPaidBookingIds } from "@/lib/payments";
import ReviewForm from "@/components/ReviewForm";

const statusStyle: Record<BookingStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-emerald-50 text-emerald-700",
  rejected: "bg-rose-50 text-rose-700",
  cancelled: "bg-slate-100 text-slate-600",
  completed: "bg-indigo-50 text-indigo-700",
};

function canReview(b: Booking) {
  return (b.status === "confirmed" || b.status === "completed") && new Date(b.endTime) < new Date();
}

function fmt(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function BookingsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewing, setReviewing] = useState<Booking | null>(null);
  const [notice, setNotice] = useState("");
  const [paidIds, setPaidIds] = useState<string[]>([]);

  const load = useCallback(async () => {
    try {
      setBookings(await getMyBookings());
      setPaidIds(await getPaidBookingIds());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    load();
  }, [authLoading, user, router, load]);

  async function onCancel(id: string) {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await cancelBooking(id);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">My bookings</h1>
      <p className="mt-1 text-slate-500">Track, manage and cancel your rentals.</p>

      {error && <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      {notice && <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{notice}</p>}

      {loading || authLoading ? (
        <div className="mt-6 space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-lg font-semibold text-slate-800">No bookings yet</p>
          <Link href="/" className="mt-2 inline-block text-indigo-600 hover:underline">
            Find a vehicle to rent
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {bookings.map((b) => {
            const canCancel =
              (b.status === "pending" || b.status === "confirmed") && new Date(b.startTime) > new Date() && !paidIds.includes(b.id);
            return (
              <div key={b.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-slate-900">{b.vehicleName}</h2>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyle[b.status]}`}>
                      {b.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {fmt(b.startTime)} &rarr; {fmt(b.endTime)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-lg font-bold text-slate-900">&#8377;{b.totalAmount}</p>
                  {canReview(b) && (
                    <button onClick={() => setReviewing(b)} className="rounded-lg border border-indigo-200 px-3 py-1.5 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50">Review</button>
                  )}
                  {paidIds.includes(b.id) && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Paid</span>
                  )}
                  {b.status === "confirmed" && !paidIds.includes(b.id) && new Date(b.endTime) > new Date() && (
                    <PayButton booking={b} onPaid={() => { setNotice("Payment successful."); load(); }} onError={setError} />
                  )}
                  {canCancel && (
                    <button
                      onClick={() => onCancel(b.id)}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    {reviewing && (
        <ReviewForm bookingId={reviewing.id} vehicleName={reviewing.vehicleName} onClose={() => setReviewing(null)} onSubmitted={() => { setReviewing(null); setNotice("Thanks! Your review has been posted."); }} />
      )}
    </main>
  );
}











