"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import BookingModal from "@/components/BookingModal";
import Icon from "@/components/Icon";
import ReviewList from "@/components/ReviewList";
import { getShopReviews, Review } from "@/lib/reviews";
import { getShop } from "@/lib/api";
import { Shop, Vehicle } from "@/types";

const ShopMap = dynamic(() => import("@/components/ShopMap"), {
  ssr: false,
  loading: () => <div className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />,
});

const conditionStyle: Record<string, string> = {
  excellent: "bg-emerald-50 text-emerald-800",
  good: "bg-sky-50 text-sky-800",
  fair: "bg-amber-50 text-amber-800",
  needs_service: "bg-rose-50 text-rose-800",
};

export default function ShopDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Vehicle | null>(null);
  const [notice, setNotice] = useState("");
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    getShopReviews(params.id).then(setReviews);
    getShop(params.id).then((data) => {
      setShop(data);
      setLoading(false);
    });
  }, [params.id]);

  function onBookClick(vehicle: Vehicle) {
    if (!user) {
      router.push("/login");
      return;
    }
    setNotice("");
    setSelected(vehicle);
  }

  if (loading) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-10" aria-busy="true">
        <span className="sr-only">Loading...</span>
        <div className="h-6 w-32 animate-pulse rounded-full bg-slate-200/70" />
        <div className="mt-5 h-48 animate-pulse rounded-2xl bg-slate-200/70" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="h-36 animate-pulse rounded-2xl bg-slate-200/70" />
          <div className="h-36 animate-pulse rounded-2xl bg-slate-200/70" />
        </div>
      </main>
    );
  }

  if (!shop) {
    return (
      <main className="px-4 py-12 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-md rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-lg font-semibold text-ink">Shop not found</p>
          <p className="mt-1 text-sm text-slate-600">This shop may have been removed or the link is wrong.</p>
          <Link
            href="/shops"
            className="mt-5 inline-block rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Back to shops
          </Link>
        </div>
      </main>
    );
  }

  const available = shop.vehicles.filter((v) => v.isAvailable).length;
  const from = shop.vehicles.length ? Math.min(...shop.vehicles.map((v) => v.pricePerDay)) : null;
  const hasMap = shop.latitude != null && shop.longitude != null;

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      <Link href="/shops" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
        <Icon name="chevronLeft" className="h-4 w-4" />
        Back to shops
      </Link>

      <header className="mt-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl">{shop.name}</h1>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-slate-600">
              <Icon name="pin" className="h-4 w-4 shrink-0" />
              {shop.address}, {shop.city}
            </p>
          </div>
          {shop.isVerified && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
              <Icon name="check" className="h-3.5 w-3.5" />
              Verified
            </span>
          )}
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-4">
          <div className="bg-white px-5 py-4">
            <dt className="text-xs font-medium text-slate-600">Rating</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums text-ink">
              <span className="text-copper">&#9733;</span> {shop.rating.toFixed(1)}
            </dd>
          </div>
          <div className="bg-white px-5 py-4">
            <dt className="text-xs font-medium text-slate-600">Reviews</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums text-ink">{shop.reviewCount}</dd>
          </div>
          <div className="bg-white px-5 py-4">
            <dt className="text-xs font-medium text-slate-600">Vehicles available</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums text-ink">
              {available} <span className="text-sm font-normal text-slate-600">of {shop.vehicles.length}</span>
            </dd>
          </div>
          <div className="bg-white px-5 py-4">
            <dt className="text-xs font-medium text-slate-600">From</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums text-ink">
              {from === null ? "--" : <>&#8377;{from}</>} <span className="text-sm font-normal text-slate-600">/day</span>
            </dd>
          </div>
        </dl>
      </header>

      {notice && (
        <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          {notice}
        </p>
      )}

      <div className={`mt-6 grid gap-6 ${hasMap ? "lg:grid-cols-[minmax(0,1fr)_360px]" : ""}`}>
        <div className="min-w-0">
          <h2 className="text-xl">Vehicles</h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {available} of {shop.vehicles.length} available
            {!user && " - log in to book a vehicle."}
          </p>

          {shop.vehicles.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
              No vehicles listed yet.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {shop.vehicles.map((v) => (
                <div key={v.id} className="flex flex-col rounded-2xl border border-line bg-white p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700">
                      {v.category === "suv" ? "SUV" : v.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${conditionStyle[v.condition] ?? ""}`}
                    >
                      {v.condition.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-ink">{v.name}</h3>
                  <div className="mt-auto pt-5">
                    <div className="flex items-end justify-between gap-3 border-t border-line pt-4">
                      <div>
                        <p className="text-sm text-slate-600">
                          <span className="text-lg font-semibold text-ink">&#8377;{v.pricePerDay}</span> /day
                        </p>
                        {v.pricePerHour != null && (
                          <p className="text-xs text-slate-600">or &#8377;{v.pricePerHour} /hour</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onBookClick(v)}
                        disabled={!v.isAvailable}
                        aria-label={v.isAvailable ? `Book ${v.name}` : `${v.name} is unavailable`}
                        className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600"
                      >
                        {v.isAvailable ? "Book" : "Unavailable"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <h2 className="mt-10 text-xl">Reviews</h2>
          <div className="mt-4">
            <ReviewList reviews={reviews} />
          </div>
        </div>

        {hasMap && (
          <aside aria-label="Shop location" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <h2 className="text-xl">Location</h2>
            <div className="mt-4">
              <ShopMap latitude={shop.latitude as number} longitude={shop.longitude as number} label={shop.name} />
            </div>
            <p className="mt-3 text-sm text-slate-600">
              {shop.address}, {shop.city}
            </p>
          </aside>
        )}
      </div>

      {selected && (
        <BookingModal
          vehicle={selected}
          onClose={() => setSelected(null)}
          onBooked={() => {
            setSelected(null);
            router.push("/bookings");
          }}
        />
      )}
    </main>
  );
}