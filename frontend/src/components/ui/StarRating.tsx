"use client";

export default function StarRating({ value, onChange, size = "sm" }: { value: number; onChange?: (v: number) => void; size?: "sm" | "lg" }) {
  const dim = size === "lg" ? "text-4xl" : "text-sm";
  return (
    <div className={`inline-flex ${dim}`} role={onChange ? "radiogroup" : "img"} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const color = n <= Math.round(value) ? "text-amber-500" : "text-slate-300";
        return onChange ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === value}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            onClick={() => onChange(n)}
            className={`${color} flex h-12 w-12 items-center justify-center transition-transform hover:scale-110 active:scale-95`}
          >
            ★
          </button>
        ) : (
          <span key={n} className={color} aria-hidden="true">★</span>
        );
      })}
    </div>
  );
}
