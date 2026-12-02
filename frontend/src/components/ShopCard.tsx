import Link from "next/link";
import { Shop, VehicleCategory } from "@/types";

const categoryGradient: Record<VehicleCategory, string> = {
  bicycle: "from-emerald-500 to-teal-600",
  scooter: "from-sky-500 to-blue-600",
  bike: "from-orange-500 to-rose-600",
  car: "from-indigo-500 to-violet-600",
  suv: "from-slate-700 to-slate-900",
};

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
  const gradient = categoryGradient[categories[0] ?? "car"];

  return (
    <Link
      href={`/shops/${shop.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className={`relative flex h-28 items-end bg-gradient-to-br ${gradient} p-4`}>
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/90 text-xl font-bold text-slate-900 shadow">
          {shop.name.charAt(0)}
        </span>
        {shop.isVerified && (
          <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-emerald-700 shadow-sm">
            &#10003; Verified
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-lg font-semibold text-slate-900 group-hover:text-indigo-600">{shop.name}</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          {shop.address}, {shop.city}
        </p>

        <div className="mt-3 flex items-center gap-3 text-sm">
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
            &#9733; {shop.rating.toFixed(1)}
          </span>
          <span className="text-slate-500">{shop.reviewCount} reviews</span>
          {shop.distanceKm > 0 && <span className="text-slate-500">&middot; {shop.distanceKm} km away</span>}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((c) => (
            <span key={c} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              {categoryLabel[c]}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Starting from</p>
            <p className="text-xl font-bold text-slate-900">
              &#8377;{startingPrice}
              <span className="text-sm font-normal text-slate-500"> /day</span>
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              availableCount > 0 ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
            }`}
          >
            {availableCount > 0 ? `${availableCount} available` : "Fully booked"}
          </span>
        </div>
      </div>
    </Link>
  );
}
