import Link from "next/link";
import { StatusBadge } from "@/components/ui/Badge";
import Icon from "@/components/ui/Icon";
import VehicleImage from "@/components/vehicles/VehicleImage";
import { dateTime, money } from "@/lib/format";
import type { Booking } from "@/lib/types";

/** Shared booking row: renter sees the shop, owner/admin see the renter. */
export default function BookingCard({ b, perspective, actions }: { b: Booking; perspective: "renter" | "owner" | "admin"; actions?: React.ReactNode }) {
  const who = perspective === "renter" ? b.shopName : b.renterName;
  return (
    <article className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-4 shadow-card transition-shadow hover:shadow-lift sm:flex-row sm:items-center sm:p-5">
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <VehicleImage src={b.vehicleImage} category={b.vehicleCategory ?? "scooter"} alt="" sizes="96px" className="h-16 w-24 shrink-0 rounded-2xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {perspective === "renter" ? (
              <Link href={`/vehicles/${b.vehicleId}`} className="-my-2.5 flex min-h-11 min-w-0 items-center font-semibold text-ink hover:text-brand"><span className="truncate">{b.vehicleName}</span></Link>
            ) : (
              <h3 className="truncate font-semibold text-ink">{b.vehicleName}</h3>
            )}
            <StatusBadge status={b.status} />
            {b.isPaid && <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">Paid</span>}
          </div>
          {who && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-slate-600">
              <Icon name={perspective === "renter" ? "store" : "user"} className="h-3.5 w-3.5 shrink-0" />
              {who}
              {perspective === "admin" && b.shopName ? ` → ${b.shopName}` : ""}
            </p>
          )}
          <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
            <Icon name="calendar" className="h-3.5 w-3.5 shrink-0" />
            {dateTime(b.startTime)} → {dateTime(b.endTime)}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line pt-3 sm:justify-end sm:border-0 sm:pt-0">
        <p className="text-lg font-bold text-ink">{money(b.totalAmount)}</p>
        {actions && <div className="flex flex-wrap items-center justify-end gap-2">{actions}</div>}
      </div>
    </article>
  );
}

export function BookingCardSkeleton() {
  return (
    <div className="flex items-center gap-4 rounded-3xl border border-line bg-white p-5">
      <div className="skeleton h-16 w-24 shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-5 w-1/2" />
        <div className="skeleton h-4 w-1/3" />
      </div>
      <div className="skeleton hidden h-9 w-24 sm:block" />
    </div>
  );
}
