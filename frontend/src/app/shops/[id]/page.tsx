"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getShop } from "@/lib/api";
import { Shop } from "@/types";

const ShopMap = dynamic(() => import("@/components/ShopMap"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl bg-gray-100" />,
});

const conditionStyle: Record<string, string> = {
  excellent: "bg-green-100 text-green-700",
  good: "bg-blue-100 text-blue-700",
  fair: "bg-yellow-100 text-yellow-700",
  needs_service: "bg-red-100 text-red-700",
};

export default function ShopDetailPage() {
  const params = useParams<{ id: string }>();
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getShop(params.id).then((data) => {
      setShop(data);
      setLoading(false);
    });
  }, [params.id]);

  if (loading) {
    return <main className="mx-auto max-w-5xl px-4 py-8 text-gray-500">Loading...</main>;
  }

  if (!shop) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8">
        <p className="text-gray-700">Shop not found.</p>
        <Link href="/" className="text-blue-600 underline">
          Back to shops
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link href="/" className="text-sm text-blue-600 hover:underline">
        &larr; Back to shops
      </Link>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{shop.name}</h1>
          <p className="text-gray-600">
            {shop.address}, {shop.city}
          </p>
          <p className="mt-1 text-sm text-gray-700">
            &#9733; {shop.rating.toFixed(1)} ({shop.reviewCount} reviews)
          </p>
        </div>
        {shop.isVerified && (
          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">Verified</span>
        )}
      </div>

      {shop.latitude != null && shop.longitude != null && (
        <div className="mt-6">
          <ShopMap latitude={shop.latitude} longitude={shop.longitude} label={shop.name} />
        </div>
      )}

      <h2 className="mt-8 text-xl font-semibold text-gray-900">Vehicles</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {shop.vehicles.map((v) => (
          <div key={v.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-gray-900">{v.name}</h3>
                <p className="text-sm capitalize text-gray-500">{v.category}</p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${conditionStyle[v.condition]}`}>
                {v.condition.replace("_", " ")}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-gray-900">
                <span className="text-lg font-semibold">&#8377;{v.pricePerDay}</span>
                <span className="text-sm text-gray-500"> /day</span>
              </p>
              <button
                disabled={!v.isAvailable}
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                {v.isAvailable ? "Book" : "Unavailable"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
