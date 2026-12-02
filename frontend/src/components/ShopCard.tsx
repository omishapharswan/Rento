import { Shop } from "@/types";

export default function ShopCard({ shop }: { shop: Shop }) {
  const available = shop.vehicles.filter((v) => v.isAvailable).length;
  const startingPrice = Math.min(...shop.vehicles.map((v) => v.pricePerDay));

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{shop.name}</h2>
          <p className="text-sm text-gray-500">
            {shop.address}, {shop.city}
          </p>
        </div>
        {shop.isVerified && (
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
            Verified
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center gap-4 text-sm text-gray-700">
        <span>⭐ {shop.rating.toFixed(1)} ({shop.reviewCount})</span>
        <span>📍 {shop.distanceKm} km</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {shop.vehicles.map((v) => (
          <span
            key={v.id}
            className={`rounded-md px-2 py-1 text-xs ${
              v.isAvailable ? "bg-blue-50 text-blue-700" : "bg-gray-100 text-gray-400 line-through"
            }`}
          >
            {v.name}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm text-gray-600">
          From <span className="font-semibold text-gray-900">₹{startingPrice}</span>/day
          {" · "}
          {available} available
        </p>
        <button className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
          View vehicles
        </button>
      </div>
    </div>
  );
}
