"use client";

import Icon from "@/components/ui/Icon";

export default function Pagination({
  page, pageSize, total, onChange, busy,
}: {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
  busy?: boolean;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const btn =
    "flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white";
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 pt-4">
      <p className="text-sm text-slate-600" aria-live="polite">
        {from}–{to} of {total.toLocaleString("en-IN")}
      </p>
      <div className="flex items-center gap-2">
        <button type="button" className={btn} onClick={() => onChange(page - 1)} disabled={page <= 1 || busy} aria-label="Previous page">
          <Icon name="chevronLeft" className="h-5 w-5" />
        </button>
        <span className="min-w-14 text-center text-sm font-medium tabular-nums text-ink">
          {page} / {pages}
        </span>
        <button type="button" className={btn} onClick={() => onChange(page + 1)} disabled={page >= pages || busy} aria-label="Next page">
          <Icon name="chevronRight" className="h-5 w-5" />
        </button>
      </div>
    </nav>
  );
}
