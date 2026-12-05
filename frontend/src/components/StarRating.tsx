"use client";

interface Props {
  value: number;
  onChange?: (value: number) => void;
  size?: "sm" | "lg";
}

export default function StarRating({ value, onChange, size = "sm" }: Props) {
  const dim = size === "lg" ? "text-3xl" : "text-base";
  return (
    <div
      className={`inline-flex ${dim}`}
      role={onChange ? "radiogroup" : "img"}
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const color = n <= value ? "text-copper" : "text-slate-300";
        return onChange ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === value}
            onClick={() => onChange(n)}
            className={`${color} px-0.5 transition-transform hover:scale-110`}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
          >
            &#9733;
          </button>
        ) : (
          <span key={n} className={color}>
            &#9733;
          </span>
        );
      })}
    </div>
  );
}