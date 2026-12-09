"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import BookingPanel from "@/components/booking/BookingPanel";
import Button from "@/components/ui/Button";
import { ErrorState, Skeleton } from "@/components/ui/Feedback";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import VehicleCard from "@/components/vehicles/VehicleCard";
import VehicleImage from "@/components/vehicles/VehicleImage";
import { errorMessage } from "@/lib/api";
import { CATEGORY_LABEL, CONDITION_LABEL, money } from "@/lib/format";
import { useSimilar, useVehicle } from "@/lib/queries";

const ShopMap = dynamic(() => import("@/components/vehicles/ShopMap"), {
  ssr: false,
  loading: () => <Skeleton className="h-[260px] w-full rounded-2xl" />,
});

function Duration({ children }: { children: (days?: number, hours?: number) => React.ReactNode }) {
  const params = useSearchParams();
  return <>{children(Number(params.get("days")) || undefined, Number(params.get("hours")) || undefined)}</>;
}

export default function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const vehicle = useVehicle(id);
  const similar = useSimilar(id);
  const [sheet, setSheet] = useState(false);

  if (vehicle.isError) {
    return <ErrorState message={errorMessage(vehicle.error, "This vehicle is not available.")} onRetry={() => vehicle.refetch()} />;
  }
  if (vehicle.isPending) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Skeleton className="aspect-[16/10] w-full rounded-3xl" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
        </div>
        <Skeleton className="hidden h-96 rounded-3xl lg:block" />
      </div>
    );
  }

  const v = vehicle.data;
  const facts = [
    { label: "Type", value: CATEGORY_LABEL[v.category], icon: "car" as const },
    { label: "Condition", value: CONDITION_LABEL[v.condition], icon: "shield" as const },
    { label: "Hourly", value: v.pricePerHour ? `${money(v.pricePerHour)}/hr` : "Daily only", icon: "clock" as const },
    { label: "Pickup", value: v.location || v.shopAddress, icon: "pin" as const },
  ];

  return (
    <div className="pb-20 lg:pb-0">
      <Link href="/vehicles" className="inline-flex h-11 items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-ink">
        <Icon name="arrowLeft" className="h-4 w-4" />
        Back to results
      </Link>

      <div className="mt-2 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-8">
          <VehicleImage src={v.imageUrl} category={v.category} alt={v.name} priority sizes="(min-width: 1024px) 60vw, 100vw" className="aspect-[16/10] w-full rounded-3xl" />
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-3xl">{v.name}</h1>
                <p className="mt-1 text-slate-600">{v.brand ? `${v.brand} · ` : ""}{CATEGORY_LABEL[v.category]}</p>
              </div>
              {!v.isAvailable && <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">Currently unavailable</span>}
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              {facts.map((f) => (
                <div key={f.label} className="rounded-2xl border border-line bg-white p-4">
                  <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Icon name={f.icon} className="h-4 w-4" />
                    {f.label}
                  </dt>
                  <dd className="mt-1 line-clamp-2 text-sm font-semibold text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Rented by</p>
                <Link href={`/shops/${v.shopId}`} className="mt-1 block text-lg font-semibold text-ink hover:text-brand">{v.shopName}</Link>
                <p className="text-sm text-slate-600">{v.shopAddress}, {v.shopCity}</p>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-900">
                <Icon name="star" className="h-4 w-4 fill-amber-400 text-amber-400" />
                {v.shopRating ? v.shopRating.toFixed(1) : "New"}
                <span className="font-normal text-amber-800/70">({v.reviewCount} reviews)</span>
              </div>
            </div>
            {v.latitude != null && v.longitude != null && (
              <div className="mt-5">
                <ShopMap latitude={v.latitude} longitude={v.longitude} label={v.shopName} />
              </div>
            )}
          </section>

          {(similar.data?.length ?? 0) > 0 && (
            <section aria-labelledby="similar">
              <h2 id="similar" className="text-xl">Similar vehicles</h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                {similar.data!.slice(0, 4).map((s) => <VehicleCard key={s.id} v={s} />)}
              </div>
            </section>
          )}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-3xl border border-line bg-white p-6 shadow-lift">
            <p>
              <span className="text-3xl font-bold text-ink">{money(v.pricePerDay)}</span>
              <span className="text-slate-500"> /day</span>
            </p>
            <div className="mt-5">
              <Suspense>
                <Duration>{(days, hours) => <BookingPanel vehicle={v} days={days} hours={hours} />}</Duration>
              </Suspense>
            </div>
          </div>
        </aside>
      </div>

      <div className="glass fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-line px-4 py-3 lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-4">
          <p>
            <span className="text-xl font-bold text-ink">{money(v.pricePerDay)}</span>
            <span className="text-sm text-slate-500"> /day</span>
          </p>
          <Button size="lg" onClick={() => setSheet(true)} disabled={!v.isAvailable}>
            {v.isAvailable ? "Book now" : "Unavailable"}
          </Button>
        </div>
      </div>
      <Modal open={sheet} onClose={() => setSheet(false)} title={`Book ${v.name}`} description={`${money(v.pricePerDay)}/day · ${v.shopName}`}>
        <Suspense>
          <Duration>{(days, hours) => <BookingPanel vehicle={v} days={days} hours={hours} onDone={() => setSheet(false)} />}</Duration>
        </Suspense>
      </Modal>
    </div>
  );
}
