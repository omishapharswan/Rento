"use client";

import { VehicleCategory } from "@/types";

export type CategoryFilter = VehicleCategory | "all";

export const CATEGORY_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "All vehicles" },
  { value: "bicycle", label: "Bicycles" },
  { value: "scooter", label: "Scooters" },
  { value: "bike", label: "Bikes" },
  { value: "car", label: "Cars" },
  { value: "suv", label: "SUVs" },
];

interface Props {
  value: CategoryFilter;
  onChange: (value: CategoryFilter) => void;
  counts?: Partial<Record<CategoryFilter, number>>;
}

export default function CategoryBar({ value, onChange, counts }: Props) {
  return (
    <div role="group" aria-label="Vehicle category" className="flex flex-wrap gap-2">
      {CATEGORY_OPTIONS.map((c) => {
        const active = value === c.value;
        return (
          <button
            key={c.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(c.value)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              active
                ? "border-brand bg-brand text-white"
                : "border-line bg-white text-slate-700 hover:border-brand hover:text-brand"
            }`}
          >
            {c.label}
            {counts && (
              <span className={`ml-2 text-xs tabular-nums ${active ? "text-white/80" : "text-slate-600"}`}>
                {counts[c.value] ?? 0}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}