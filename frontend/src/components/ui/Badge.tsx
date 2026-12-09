import { SHOP_STATUS_LABEL, STATUS_LABEL } from "@/lib/format";
import type { BookingStatus, ShopStatus } from "@/lib/types";

const BOOKING_TONE: Record<BookingStatus, string> = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  confirmed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  completed: "bg-sky-50 text-sky-800 ring-sky-200",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
};

const SHOP_TONE: Record<ShopStatus, string> = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  approved: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  suspended: "bg-rose-50 text-rose-700 ring-rose-200",
};

const base = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset whitespace-nowrap";

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`${base} ${BOOKING_TONE[status]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function ShopStatusBadge({ status }: { status: ShopStatus }) {
  return <span className={`${base} ${SHOP_TONE[status]}`}>{SHOP_STATUS_LABEL[status]}</span>;
}

export function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`${base} bg-white/90 text-slate-700 ring-line ${className}`}>{children}</span>;
}
