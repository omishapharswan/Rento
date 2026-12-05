import Link from "next/link";
import { VehicleCategory, VehicleCondition } from "@/types";

export interface TileVehicle {
  id: string;
  name: string;
  category: VehicleCategory;
  condition: VehicleCondition;
  pricePerDay: number;
  isAvailable: boolean;
  shopId: string;
  shopName: string;
  shopCity: string;
}

const conditionStyle: Record<string, string> = {
  excellent: "bg-emerald-50 text-emerald-800",
  good: "bg-sky-50 text-sky-800",
  fair: "bg-amber-50 text-amber-800",
  needs_service: "bg-rose-50 text-rose-800",
};

export default function VehicleTile({ v }: { v: TileVehicle }) {
  return (
    <Link
      href={`/shops/${v.shopId}`}
      className="flex flex-col rounded-2xl border border-line bg-white p-5 transition hover:border-brand hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700">
          {v.category === "suv" ? "SUV" : v.category}
        </span>
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${conditionStyle[v.condition] ?? ""}`}>
          {v.condition.replace("_", " ")}
        </span>
      </div>
      <h3 className="mt-4 text-base font-semibold text-ink">{v.name}</h3>
      <p className="mt-0.5 text-sm text-slate-600">
        {v.shopName}, {v.shopCity}
      </p>
      <div className="mt-auto pt-5">
        <div className="flex items-end justify-between border-t border-line pt-4">
          <p className="text-sm text-slate-600">
            <span className="text-lg font-semibold text-ink">&#8377;{v.pricePerDay}</span> /day
          </p>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              v.isAvailable ? "bg-brand-soft text-brand" : "bg-slate-100 text-slate-600"
            }`}
          >
            {v.isAvailable ? "Available" : "Booked"}
          </span>
        </div>
      </div>
    </Link>
  );
}