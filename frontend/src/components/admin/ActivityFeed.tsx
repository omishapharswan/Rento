"use client";

import { Skeleton } from "@/components/ui/Feedback";
import Icon, { type IconName } from "@/components/ui/Icon";
import { timeAgo } from "@/lib/format";
import { useActivity } from "@/lib/queries";
import type { ActivityItem } from "@/lib/types";

const KIND: Record<ActivityItem["kind"], { icon: IconName; tone: string }> = {
  signup: { icon: "user", tone: "bg-sky-50 text-sky-700" },
  shop: { icon: "store", tone: "bg-copper-soft text-copper" },
  booking: { icon: "calendar", tone: "bg-brand-soft text-brand" },
  status: { icon: "check", tone: "bg-emerald-50 text-emerald-700" },
  review: { icon: "star", tone: "bg-amber-50 text-amber-700" },
};

export default function ActivityFeed() {
  const feed = useActivity();
  return (
    <section aria-labelledby="activity" className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
      <h2 id="activity" className="text-lg">Recent activity</h2>
      {feed.isPending ? (
        <div className="mt-4 space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-10" />)}</div>
      ) : feed.isError || !feed.data.length ? (
        <p className="mt-4 text-sm text-slate-500">No activity yet.</p>
      ) : (
        <ol className="mt-4 space-y-1">
          {feed.data.map((a, i) => (
            <li key={`${a.kind}-${a.at}-${i}`} className="flex items-start gap-3 rounded-xl p-2 transition-colors hover:bg-slate-50">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${KIND[a.kind].tone}`}>
                <Icon name={KIND[a.kind].icon} className="h-4 w-4" />
              </span>
              <p className="min-w-0 flex-1 text-sm leading-snug text-slate-700">
                <span className="font-semibold text-ink">{a.title}</span> {a.detail}
              </p>
              <time dateTime={a.at} className="shrink-0 text-xs text-slate-500">{timeAgo(a.at)}</time>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
