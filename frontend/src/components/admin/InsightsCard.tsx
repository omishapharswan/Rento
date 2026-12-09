"use client";

import Button from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Feedback";
import Icon from "@/components/ui/Icon";
import { useInsights } from "@/lib/queries";
import type { Range } from "@/lib/types";

export default function InsightsCard({ range }: { range: Range }) {
  const insights = useInsights(range);
  return (
    <section aria-labelledby="ai-insights" className="relative overflow-hidden rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-white p-5 shadow-card sm:p-6">
      <div aria-hidden="true" className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-mint/20 blur-2xl" />
      <div className="relative flex items-start justify-between gap-3">
        <h2 id="ai-insights" className="flex items-center gap-2 text-lg">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand text-white"><Icon name="sparkles" className="h-4 w-4" /></span>
          AI insights
        </h2>
        <Button variant="ghost" size="sm" onClick={() => insights.refetch()} disabled={insights.isFetching} aria-label="Refresh insights">
          <Icon name="refresh" className={`h-4 w-4 ${insights.isFetching ? "animate-spin" : ""}`} />
        </Button>
      </div>
      <div className="relative mt-3" aria-live="polite">
        {insights.isPending ? (
          <div className="space-y-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-11/12" /><Skeleton className="h-4 w-4/5" /></div>
        ) : insights.isError ? (
          <p className="text-sm text-slate-600">Insights are unavailable right now.</p>
        ) : (
          <>
            <p className="text-[15px] leading-relaxed text-slate-700">{insights.data.summary}</p>
            <p className="mt-3 text-xs text-slate-500">{insights.data.source === "llm" ? "Written by a language model from the numbers above." : "Rule-based summary (no LLM key configured)."}</p>
          </>
        )}
      </div>
    </section>
  );
}
