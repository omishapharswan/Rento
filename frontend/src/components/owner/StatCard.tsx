import Counter from "@/components/ui/Counter";
import Icon, { type IconName } from "@/components/ui/Icon";

export default function StatCard({ label, value, icon, format, hint, tone = "brand" }: {
  label: string;
  value: number;
  icon: IconName;
  format?: (n: number) => string;
  hint?: string;
  tone?: "brand" | "amber" | "sky" | "copper";
}) {
  const tones = { brand: "bg-brand-soft text-brand", amber: "bg-amber-50 text-amber-700", sky: "bg-sky-50 text-sky-700", copper: "bg-copper-soft text-copper" };
  return (
    <div className="rounded-3xl border border-line bg-white p-5 shadow-card">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-600">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon name={icon} className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold text-ink sm:text-3xl"><Counter value={value} format={format} /></p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
