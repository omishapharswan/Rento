import StarRating from "@/components/StarRating";
import { Review } from "@/lib/reviews";

const sentimentStyle: Record<string, string> = {
  positive: "bg-emerald-50 text-emerald-800",
  neutral: "bg-slate-100 text-slate-700",
  negative: "bg-rose-50 text-rose-800",
};

export default function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
        No reviews yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {reviews.map((r) => (
        <div key={r.id} className="rounded-2xl border border-line bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
                {r.userName.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{r.userName}</p>
                <p className="text-xs text-slate-600">
                  {new Date(r.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                </p>
              </div>
            </div>
            <StarRating value={r.rating} />
          </div>
          {r.comment && <p className="mt-3 text-sm leading-relaxed text-slate-700">{r.comment}</p>}
          {r.sentimentLabel && (
            <span
              className={`mt-3 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                sentimentStyle[r.sentimentLabel] ?? sentimentStyle.neutral
              }`}
            >
              {r.sentimentLabel}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}