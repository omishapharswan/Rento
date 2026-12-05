"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import BookingModal from "@/components/BookingModal";
import ReviewList from "@/components/ReviewList";
import { getShopReviews, Review } from "@/lib/reviews";
import { getShop } from "@/lib/api";
import { Shop, Vehicle } from "@/types";

const ShopMap = dynamic(() => import("@/components/ShopMap"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl bg-gray-100" />,
});

const conditionStyle: Record<string, string> = {
  excellent: "bg-emerald-50 text-emerald-700",
  good: "bg-sky-50 text-sky-700",
  fair: "bg-amber-50 text-amber-700",
  needs_service: "bg-rose-50 text-rose-700",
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
    return <main className="mx-auto max-w-5xl px-4 py-8 text-slate-500">Loading...</main>;
  }

  if (!shop) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8">
        <p className="text-slate-700">Shop not found.</p>
        <Link href="/" className="text-indigo-600 underline">
          Back to shops
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link href="/" className="text-sm font-medium text-indigo-600 hover:underline">
        &larr; Back to shops
      </Link>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{shop.name}</h1>
          <p className="text-slate-600">
            {shop.address}, {shop.city}
          </p>
          <p className="mt-2 inline-flex items-center gap-2 text-sm">
            <span className="rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">&#9733; {shop.rating.toFixed(1)}</span>
            <span className="text-slate-500">{shop.reviewCount} reviews</span>
          </p>
        </div>
        {shop.isVerified && (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">&#10003; Verified</span>
        )}
      </div>

      {notice && <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{notice}</p>}

      {shop.latitude != null && shop.longitude != null && (
        <div className="mt-6">
          <ShopMap latitude={shop.latitude} longitude={shop.longitude} label={shop.name} />
        </div>
      )}

      <h2 className="mt-8 text-xl font-semibold text-slate-900">Vehicles</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {shop.vehicles.map((v) => (
          <div key={v.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-slate-900">{v.name}</h3>
                <p className="text-sm capitalize text-slate-500">{v.category === "suv" ? "SUV" : v.category}</p>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${conditionStyle[v.condition]}`}>
                {v.condition.replace("_", " ")}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-slate-900">
                <span className="text-lg font-bold">&#8377;{v.pricePerDay}</span>
                <span className="text-sm text-slate-500"> /day</span>
              </p>
              <button
                onClick={() => onBookClick(v)}
                disabled={!v.isAvailable}
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {v.isAvailable ? "Book" : "Unavailable"}
              </button>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-semibold text-slate-900">Reviews</h2>
      <div className="mt-4"><ReviewList reviews={reviews} /></div>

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




