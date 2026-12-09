"use client";

import dynamic from "next/dynamic";
import ActivityFeed from "@/components/admin/ActivityFeed";
import InsightsCard from "@/components/admin/InsightsCard";
import KpiCard, { KpiSkeleton } from "@/components/admin/KpiCard";
import PageHeader from "@/components/layout/PageHeader";
import { RANGES, useRange } from "@/components/layout/RangePicker";
import { ErrorState, Skeleton } from "@/components/ui/Feedback";
import { errorMessage } from "@/lib/api";
import { money, moneyCompact, num, pctChange, rate } from "@/lib/format";
import { useDashboard } from "@/lib/queries";
import type { Dashboard } from "@/lib/types";

const load = () => import("@/components/admin/Charts");
const BookingsTrend = dynamic(() => load().then((m) => m.BookingsTrend), { ssr: false, loading: () => <Skeleton className="h-72" /> });
const StatusDonut = dynamic(() => load().then((m) => m.StatusDonut), { ssr: false, loading: () => <Skeleton className="h-44" /> });
const TopShops = dynamic(() => load().then((m) => m.TopShops), { ssr: false, loading: () => <Skeleton className="h-64" /> });
const VehicleTypes = dynamic(() => load().then((m) => m.VehicleTypes), { ssr: false, loading: () => <Skeleton className="h-64" /> });
const Funnel = dynamic(() => load().then((m) => m.Funnel), { ssr: false, loading: () => <Skeleton className="h-64" /> });

const cumulative = (xs: number[]) => xs.reduce<number[]>((acc, x) => [...acc, (acc.at(-1) ?? 0) + x], []);

function kpis(d: Dashboard) {
  const { current: c, previous: p, totals: t, series } = d;
  const growth = (total: number, added: number) => (total - added > 0 ? (added / (total - added)) * 100 : null);
  const curSuccess = rate(c.success, c.bookings);
  const curCancel = rate(c.cancelled, c.bookings);
  return [
    { label: "Total shops", value: t.shops, icon: "store" as const, change: growth(t.shops, c.new_shops), sub: `${t.shops_approved} approved · ${t.shops_pending} pending`, spark: cumulative(series.map((s) => s.new_shops)) },
    { label: "Total users", value: t.users, icon: "users" as const, change: growth(t.users, c.signups), sub: `${num(c.signups)} new`, spark: cumulative(series.map((s) => s.signups)) },
    { label: "Total bookings", value: c.bookings, icon: "calendar" as const, change: pctChange(c.bookings, p.bookings), sub: "vs previous period", spark: series.map((s) => s.bookings) },
    { label: "Ride success rate", value: curSuccess, format: (n: number) => `${n.toFixed(1)}%`, icon: "check" as const, unit: "pts" as const, change: p.bookings ? curSuccess - rate(p.success, p.bookings) : null, sub: "confirmed + completed", spark: series.map((s) => rate(s.success, s.bookings)) },
    { label: "Cancellation rate", value: curCancel, format: (n: number) => `${n.toFixed(1)}%`, icon: "close" as const, unit: "pts" as const, invert: true, change: p.bookings ? curCancel - rate(p.cancelled, p.bookings) : null, sub: "of all requests", spark: series.map((s) => rate(s.cancelled, s.bookings)) },
    { label: "Revenue", value: Number(c.revenue), format: (n: number) => (n >= 100000 ? moneyCompact(n) : money(n)), icon: "wallet" as const, change: pctChange(Number(c.revenue), Number(p.revenue)), sub: "confirmed bookings", spark: series.map((s) => Number(s.revenue)) },
  ];
}

function Panel({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6 ${className}`}>
      <h2 className="mb-4 text-lg">{title}</h2>
      {children}
    </section>
  );
}

export default function AdminOverview() {
  const range = useRange();
  const dash = useDashboard(range);
  const label = RANGES.find((r) => r.value === range)?.label;
  const d = dash.data;

  return (
    <div className="space-y-6">
      <PageHeader title="Marketplace overview" subtitle={`Performance for ${range === "today" ? "today" : `the last ${label}`}, compared with the previous period.`} />

      {dash.isError ? (
        <ErrorState message={errorMessage(dash.error)} onRetry={() => dash.refetch()} />
      ) : (
        <>
          <div className={`grid grid-cols-1 gap-3 transition-opacity min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-6 ${dash.isPlaceholderData ? "opacity-70" : ""}`}>
            {d ? kpis(d).map((k) => <KpiCard key={k.label} {...k} />) : Array.from({ length: 6 }, (_, i) => <KpiSkeleton key={i} />)}
          </div>

          <InsightsCard range={range} />

          <div className="grid gap-6 lg:grid-cols-3">
            <Panel title="Bookings over time" className="lg:col-span-2">{d ? <BookingsTrend data={d} /> : <Skeleton className="h-72" />}</Panel>
            <Panel title="Booking status">{d ? <StatusDonut data={d} /> : <Skeleton className="h-44" />}</Panel>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Panel title="Top shops by bookings">{d ? <TopShops data={d} /> : <Skeleton className="h-64" />}</Panel>
            <Panel title="Vehicle type split">{d ? <VehicleTypes data={d} /> : <Skeleton className="h-64" />}</Panel>
            <Panel title="New user funnel">{d ? <Funnel data={d} /> : <Skeleton className="h-64" />}</Panel>
          </div>

          <ActivityFeed />
        </>
      )}
    </div>
  );
}
