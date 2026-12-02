import StarRating from "@/components/StarRating";
import { Review } from "@/lib/reviews";

const sentimentStyle: Record<string, string> = {
  positive: "bg-emerald-50 text-emerald-700",
  neutral: "bg-slate-100 text-slate-600",
  negative: "bg-rose-50 text-rose-700",
};

export default function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
        No reviews yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((r) => (
        <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                {r.userName.charAt(0).toUpperCase()}
              </span>
              <div>
                <p className="font-semibold text-slate-900">{r.userName}</p>
                <p className="text-xs text-slate-400">
                  {new Date(r.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                </p>
              </div>
            </div>
            <StarRating value={r.rating} />
          </div>
          {r.comment && <p className="mt-3 text-slate-700">{r.comment}</p>}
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
