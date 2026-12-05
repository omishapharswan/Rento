import Link from "next/link";
import { Shop, VehicleCategory } from "@/types";

const categoryLabel: Record<VehicleCategory, string> = {
  bicycle: "Bicycle",
  scooter: "Scooter",
  bike: "Bike",
  car: "Car",
  suv: "SUV",
};

export default function ShopCard({ shop }: { shop: Shop }) {
  const availableCount = shop.vehicles.filter((v) => v.isAvailable).length;
  const startingPrice = shop.vehicles.length ? Math.min(...shop.vehicles.map((v) => v.pricePerDay)) : 0;
  const categories = Array.from(new Set(shop.vehicles.map((v) => v.category)));

  return (
    <Link
      href={`/shops/${shop.id}`}
      className="flex flex-col rounded-2xl border border-line bg-white p-5 transition hover:border-brand hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-ink">{shop.name}</h3>
          <p className="mt-0.5 truncate text-sm text-slate-600">
            {shop.address}, {shop.city}
          </p>
        </div>
        {shop.isVerified && (
          <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">Verified</span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
        <span className="font-semibold text-ink">
          <span className="text-copper">&#9733;</span> {shop.rating.toFixed(1)}
        </span>
        <span>{shop.reviewCount} reviews</span>
        {shop.distanceKm > 0 && <span>{shop.distanceKm} km away</span>}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {categories.map((c) => (
          <span key={c} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {categoryLabel[c]}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-5">
        <div className="flex items-end justify-between border-t border-line pt-4">
          <p className="text-sm text-slate-600">
            From <span className="text-lg font-semibold text-ink">&#8377;{startingPrice}</span> /day
          </p>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              availableCount > 0 ? "bg-brand-soft text-brand" : "bg-slate-100 text-slate-600"
            }`}
          >
            {availableCount > 0 ? `${availableCount} available` : "Fully booked"}
          </span>
        </div>
      </div>
    </Link>
  );
}