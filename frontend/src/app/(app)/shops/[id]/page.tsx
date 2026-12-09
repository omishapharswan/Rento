"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import Icon from "@/components/ui/Icon";
import StarRating from "@/components/ui/StarRating";
import VehicleCard from "@/components/vehicles/VehicleCard";
import { errorMessage } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { useShop, useShopReviews } from "@/lib/queries";

export default function ShopDetailPage() {
  const { id } = useParams<{ id: string }>();
  const shop = useShop(id);
  const reviews = useShopReviews(id);

  if (shop.isError) return <ErrorState message={errorMessage(shop.error, "This shop is not available.")} onRetry={() => shop.refetch()} />;
  if (shop.isPending) return <div className="space-y-4"><Skeleton className="h-36 rounded-3xl" /><Skeleton className="h-64 rounded-3xl" /></div>;
  const s = shop.data;

  return (
    <div className="space-y-8">
      <Link href="/shops" className="inline-flex h-11 items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-ink">
        <Icon name="arrowLeft" className="h-4 w-4" />
        All shops
      </Link>
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-brand-dark p-6 text-white sm:p-8">
        <div aria-hidden="true" className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-mint/25 blur-2xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-mint"><Icon name="shield" className="h-4 w-4" /> Verified shop</p>
            <h1 className="mt-2 text-3xl">{s.name}</h1>
            <p className="mt-1 text-white/80">{s.address}, {s.city}</p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 text-right">
            <p className="text-2xl font-bold">{s.rating ? s.rating.toFixed(1) : "New"}</p>
            <p className="text-xs text-white/70">{s.reviewCount} reviews</p>
          </div>
        </div>
      </header>

      <section aria-labelledby="fleet">
        <h2 id="fleet" className="text-xl">Fleet ({s.vehicles.length})</h2>
        {s.vehicles.length === 0 ? (
          <div className="mt-4"><EmptyState icon="car" title="No vehicles listed yet" /></div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {s.vehicles.map((v) => <VehicleCard key={v.id} v={{ ...v, shopName: s.name, shopCity: s.city }} />)}
          </div>
        )}
      </section>

      <section aria-labelledby="reviews">
        <h2 id="reviews" className="text-xl">Reviews</h2>
        {reviews.isPending ? (
          <Skeleton className="mt-4 h-32 rounded-3xl" />
        ) : !reviews.data?.length ? (
          <p className="mt-4 rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-slate-600">No reviews yet.</p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {reviews.data.slice(0, 10).map((r) => (
              <li key={r.id} className="rounded-3xl border border-line bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-ink">{r.userName}</p>
                  <span className="text-xs text-slate-500">{timeAgo(r.createdAt)}</span>
                </div>
                <div className="mt-1"><StarRating value={r.rating} /></div>
                {r.comment && <p className="mt-2 text-sm text-slate-700">{r.comment}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
