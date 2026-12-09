"use client";

import Icon from "@/components/ui/Icon";

export default function TableToolbar<T extends string>({ search, onSearch, placeholder, status, onStatus, options }: {
  search: string;
  onSearch: (v: string) => void;
  placeholder: string;
  status: T | "";
  onStatus: (v: T | "") => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          aria-label={placeholder}
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-xl border border-line bg-white pl-11 pr-4 shadow-card outline-none focus:border-brand focus:ring-4 focus:ring-brand/12"
        />
      </div>
      <select
        aria-label="Filter by status"
        value={status}
        onChange={(e) => onStatus(e.target.value as T | "")}
        className="h-11 rounded-xl border border-line bg-white px-3.5 text-sm font-medium shadow-card outline-none focus:border-brand focus:ring-4 focus:ring-brand/12 sm:w-48"
      >
        <option value="">All statuses</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
