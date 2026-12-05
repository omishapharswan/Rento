import Icon from "@/components/Icon";

const points = [
  "One-time ID check before your first booking",
  "Shop owners accept or reject every request",
  "Overlapping bookings for a vehicle are blocked",
];

export default function AuthAside({ title }: { title: string }) {
  return (
    <div className="hidden flex-col justify-between bg-brand p-10 text-white lg:flex">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-white/80">Rento</p>
        <p className="mt-3 text-2xl font-semibold leading-snug tracking-tight">{title}</p>
        <ul className="mt-8 space-y-4">
          {points.map((p) => (
            <li key={p} className="flex items-start gap-3 text-sm text-white/90">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15">
                <Icon name="check" className="h-3.5 w-3.5" />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-10 text-xs text-white/80">ID check and payments run in test mode in this build.</p>
    </div>
  );
}