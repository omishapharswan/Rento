import Sparkline from "@/components/admin/Sparkline";
import Counter from "@/components/ui/Counter";
import Icon, { type IconName } from "@/components/ui/Icon";

export default function KpiCard({ label, value, format, change, invert = false, unit = "%", sub, icon, spark }: {
  label: string;
  value: number;
  format?: (n: number) => string;
  /** percent change vs previous period; null when there is no baseline */
  change: number | null;
  /** true when a drop is good news (e.g. cancellation rate) */
  invert?: boolean;
  /** "%" for relative change, "pts" for percentage-point change of a rate */
  unit?: "%" | "pts";
  sub?: string;
  icon: IconName;
  spark: number[];
}) {
  const up = (change ?? 0) >= 0;
  const good = change === null || change === 0 ? null : up !== invert;
  return (
    <div className="flex flex-col rounded-3xl border border-line bg-white p-5 shadow-card transition-shadow hover:shadow-lift">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-slate-600">{label}</p>
        <Icon name={icon} className="h-[18px] w-[18px] text-slate-400" />
      </div>
      <p className="mt-2 text-[1.7rem] font-bold leading-tight text-ink"><Counter value={value} format={format} /></p>
      <div className="mt-1 flex min-h-5 items-center gap-2 text-xs">
        {change === null ? (
          <span className="text-slate-500">No earlier data</span>
        ) : (
          <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold ${good === null ? "bg-slate-100 text-slate-600" : good ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
            <Icon name={up ? "trendUp" : "trendDown"} className="h-3.5 w-3.5" strokeWidth={2.2} />
            {up ? "+" : "−"}{Math.abs(change).toFixed(change !== 0 && Math.abs(change) < 10 ? 1 : 0)}{unit === "pts" ? " pts" : "%"}
          </span>
        )}
        {sub && <span className="truncate text-slate-500">{sub}</span>}
      </div>
      <div className="mt-3"><Sparkline values={spark} /></div>
    </div>
  );
}

export function KpiSkeleton() {
  return (
    <div className="rounded-3xl border border-line bg-white p-5">
      <div className="skeleton h-4 w-24" />
      <div className="skeleton mt-3 h-8 w-28" />
      <div className="skeleton mt-2 h-4 w-20" />
      <div className="skeleton mt-3 h-10 w-full" />
    </div>
  );
}
