"use client";

import { Area, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CATEGORY_LABEL, STATUS_LABEL, money, moneyCompact, num } from "@/lib/format";
import type { BookingStatus, Dashboard } from "@/lib/types";

// Validated (light surface): teal/blue pass every check; the status set is the reference
// categorical order and ships with visible labels because some slots sit below 3:1.
export const SERIES = { requests: "#00a383", success: "#257de0" };
const STATUS_ORDER: BookingStatus[] = ["completed", "confirmed", "pending", "cancelled", "rejected"];
const STATUS_COLOR: Record<BookingStatus, string> = {
  completed: "#257de0",
  confirmed: "#f47230",
  pending: "#00b894",
  cancelled: "#f2a600",
  rejected: "#ee7fac",
};
const AXIS = { fontSize: 11, fill: "#637570" };
const tooltipStyle = { borderRadius: 12, border: "1px solid #e2e8e5", boxShadow: "0 8px 24px -8px rgb(15 26 23 / 0.2)", fontSize: 13 };

function bucketLabel(t: string, bucket: "hour" | "day") {
  const d = new Date(t);
  return bucket === "hour"
    ? d.toLocaleTimeString("en-IN", { hour: "numeric" })
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function BookingsTrend({ data }: { data: Dashboard }) {
  const rows = data.series.map((p) => ({ ...p, label: bucketLabel(p.t, data.bucket) }));
  return (
    <div>
      <ul className="mb-3 flex gap-4 text-xs font-medium text-slate-600" aria-label="Legend">
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: SERIES.requests }} />Requests</li>
        <li className="flex items-center gap-1.5"><span className="h-0.5 w-3.5 rounded" style={{ background: SERIES.success }} />Confirmed or completed</li>
      </ul>
      <div className="h-64 w-full">
        <ResponsiveContainer>
          <ComposedChart data={rows} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
            <defs>
              <linearGradient id="req" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={SERIES.requests} stopOpacity={0.25} />
                <stop offset="100%" stopColor={SERIES.requests} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#eef2f0" />
            <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} minTickGap={28} />
            <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} width={44} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "#91a19b", strokeDasharray: "3 3" }} />
            <Area type="monotone" dataKey="bookings" name="Requests" stroke={SERIES.requests} strokeWidth={2} fill="url(#req)" activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }} />
            <Line type="monotone" dataKey="success" name="Confirmed or completed" stroke={SERIES.success} strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function StatusDonut({ data }: { data: Dashboard }) {
  const counts = new Map(data.status_split.map((s) => [s.status, s.count]));
  const rows = STATUS_ORDER.map((s) => ({ status: s, count: counts.get(s) ?? 0 })).filter((r) => r.count > 0);
  const total = rows.reduce((n, r) => n + r.count, 0);
  if (!total) return <p className="py-16 text-center text-sm text-slate-500">No bookings in this period.</p>;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col">
      <div className="relative h-44 w-44 shrink-0">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={rows} dataKey="count" nameKey="status" innerRadius="66%" outerRadius="100%" paddingAngle={1.5} stroke="#fff" strokeWidth={2} startAngle={90} endAngle={-270}>
              {rows.map((r) => <Cell key={r.status} fill={STATUS_COLOR[r.status]} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} formatter={(v, n) => [num(Number(v)), STATUS_LABEL[n as BookingStatus]]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-ink">{num(total)}</span>
          <span className="text-xs text-slate-500">bookings</span>
        </div>
      </div>
      <ul className="w-full space-y-2 text-sm">
        {rows.map((r) => (
          <li key={r.status} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: STATUS_COLOR[r.status] }} aria-hidden="true" />
            <span className="flex-1 text-slate-700">{STATUS_LABEL[r.status]}</span>
            <span className="font-semibold tabular-nums text-ink">{num(r.count)}</span>
            <span className="w-11 text-right tabular-nums text-slate-500">{Math.round((r.count / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Meter list: full shop names stay readable at every width, bars share one scale. */
export function TopShops({ data }: { data: Dashboard }) {
  if (!data.top_shops.length) return <p className="py-16 text-center text-sm text-slate-500">No shop activity in this period.</p>;
  const max = Math.max(...data.top_shops.map((s) => s.bookings));
  return (
    <ol className="space-y-3.5">
      {data.top_shops.map((s, i) => (
        <li key={s.name} title={`${s.name}: ${num(s.bookings)} bookings, ${money(Number(s.revenue))} revenue`}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium text-ink"><span className="mr-1.5 text-xs font-semibold text-slate-400">{i + 1}</span>{s.name}</span>
            <span className="shrink-0 tabular-nums text-slate-600"><span className="font-semibold text-ink">{num(s.bookings)}</span> · {moneyCompact(Number(s.revenue))}</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full transition-[width] duration-700" style={{ width: `${(s.bookings / max) * 100}%`, background: SERIES.requests }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Meter list: one row per vehicle type, bars share a scale. */
export function VehicleTypes({ data }: { data: Dashboard }) {
  const total = data.vehicle_types.reduce((n, r) => n + r.bookings, 0);
  if (!total) return <p className="py-16 text-center text-sm text-slate-500">No bookings in this period.</p>;
  const max = Math.max(...data.vehicle_types.map((r) => r.bookings));
  return (
    <ul className="space-y-3.5">
      {data.vehicle_types.map((r) => (
        <li key={r.category}>
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium text-ink">{CATEGORY_LABEL[r.category]}</span>
            <span className="tabular-nums text-slate-600">{num(r.bookings)} · {Math.round((r.bookings / total) * 100)}%</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full transition-[width] duration-700" style={{ width: `${(r.bookings / max) * 100}%`, background: SERIES.requests }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Funnel({ data }: { data: Dashboard }) {
  const f = data.funnel;
  const steps = [
    { label: "Signed up", value: f.signups },
    { label: "Chose a role", value: f.role_chosen },
    { label: "Requested a booking", value: f.requested },
    { label: "Got confirmed", value: f.confirmed },
    { label: "Completed a ride", value: f.completed },
  ];
  if (!f.signups) return <p className="py-16 text-center text-sm text-slate-500">No new signups in this period.</p>;
  return (
    <ol className="space-y-2.5">
      {steps.map((s, i) => {
        const pct = (s.value / f.signups) * 100;
        return (
          <li key={s.label}>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-slate-700"><span className="mr-1.5 text-xs font-semibold text-slate-400">{i + 1}</span>{s.label}</span>
              <span className="tabular-nums"><span className="font-semibold text-ink">{num(s.value)}</span> <span className="text-slate-500">({Math.round(pct)}%)</span></span>
            </div>
            <div className="mt-1 h-7 overflow-hidden rounded-lg bg-slate-50">
              <div className="h-full rounded-lg transition-[width] duration-700" style={{ width: `${Math.max(pct, 1.5)}%`, background: SERIES.requests, opacity: 1 - i * 0.13 }} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

