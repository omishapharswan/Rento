import type { BookingStatus, ShopStatus, VehicleCategory, VehicleCondition } from "@/lib/types";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 });

export const money = (n: number) => inr.format(n);
export const moneyCompact = (n: number) => `₹${compact.format(n)}`;
export const num = (n: number) => n.toLocaleString("en-IN");

export function dateTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

export function dateShort(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return dateShort(iso);
}

export const CATEGORY_LABEL: Record<VehicleCategory, string> = {
  scooter: "Scooter",
  bike: "Motorbike",
  car: "Car",
  suv: "SUV",
  bicycle: "Bicycle",
};

export const CATEGORIES = Object.keys(CATEGORY_LABEL) as VehicleCategory[];

export const CONDITION_LABEL: Record<VehicleCondition, string> = {
  excellent: "Excellent",
  good: "Good",
  fair: "Fair",
  needs_service: "Needs service",
};

export const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Requested",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  rejected: "Declined",
};

export const SHOP_STATUS_LABEL: Record<ShopStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  suspended: "Suspended",
};

/** Mirrors backend pricing: hourly under 24h (capped at the day rate), otherwise whole days. */
export function estimateTotal(start: Date, end: Date, perDay: number, perHour?: number | null) {
  const ms = end.getTime() - start.getTime();
  if (!(ms > 0)) return { total: 0, label: "" };
  const hours = Math.ceil(ms / 3_600_000);
  if (perHour && hours < 24) {
    const hourly = perHour * hours;
    return hourly < perDay
      ? { total: hourly, label: `${hours} hr × ${money(perHour)}` }
      : { total: perDay, label: `1 day (capped)` };
  }
  const days = Math.ceil(hours / 24);
  return { total: perDay * days, label: `${days} day${days > 1 ? "s" : ""} × ${money(perDay)}` };
}

export function pctChange(cur: number, prev: number): number | null {
  if (!prev) return cur ? null : 0;
  return ((cur - prev) / prev) * 100;
}

export const rate = (part: number, whole: number) => (whole ? (part / whole) * 100 : 0);
