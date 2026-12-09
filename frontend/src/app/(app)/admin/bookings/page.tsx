"use client";

import { useState } from "react";
import TableToolbar from "@/components/admin/TableToolbar";
import BookingCard from "@/components/booking/BookingCard";
import PageHeader from "@/components/layout/PageHeader";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import Pagination from "@/components/ui/Pagination";
import { errorMessage } from "@/lib/api";
import { dateTime, money, STATUS_LABEL } from "@/lib/format";
import { useDebounced } from "@/lib/hooks";
import { useAdminBookings } from "@/lib/queries";
import type { BookingStatus } from "@/lib/types";

const OPTIONS = (Object.keys(STATUS_LABEL) as BookingStatus[]).map((s) => ({ value: s, label: STATUS_LABEL[s] }));

export default function AdminBookingsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<BookingStatus | "">("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search.trim(), 300);
  const bookings = useAdminBookings({ q, status: status || undefined, page });

  return (
    <div className="space-y-6">
      <PageHeader title="Bookings" subtitle="Every booking across the marketplace." />
      <TableToolbar search={search} onSearch={(v) => { setSearch(v); setPage(1); }} placeholder="Search renter, vehicle or shop" status={status} onStatus={(v) => { setStatus(v); setPage(1); }} options={OPTIONS} />

      {bookings.isError ? (
        <ErrorState message={errorMessage(bookings.error)} onRetry={() => bookings.refetch()} />
      ) : bookings.isPending ? (
        <Skeleton className="h-96 rounded-3xl" />
      ) : bookings.data.items.length === 0 ? (
        <EmptyState icon="calendar" title="No bookings match" body="Try a different search or status." />
      ) : (
        <div className={`transition-opacity ${bookings.isPlaceholderData ? "opacity-60" : ""}`}>
          <div className="relative hidden overflow-x-auto rounded-3xl border border-line bg-white shadow-card md:block">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-line bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3">Renter</th>
                  <th scope="col" className="px-5 py-3">Vehicle</th>
                  <th scope="col" className="px-5 py-3">Dates</th>
                  <th scope="col" className="px-5 py-3 text-right">Amount</th>
                  <th scope="col" className="px-5 py-3">Status</th>
                  <th scope="col" className="px-5 py-3">Requested</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {bookings.data.items.map((b) => (
                  <tr key={b.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-5 py-3.5 font-medium text-ink">{b.renterName}</td>
                    <td className="px-5 py-3.5">
                      <p className="text-ink">{b.vehicleName}</p>
                      <p className="text-xs text-slate-500">{b.shopName}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{dateTime(b.startTime)} → {dateTime(b.endTime)}</td>
                    <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-ink">
                      {money(b.totalAmount)}
                      {b.isPaid && <span className="ml-1.5 text-[10px] font-bold uppercase text-emerald-700">paid</span>}
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={b.status} /></td>
                    <td className="px-5 py-3.5 text-slate-500">{dateTime(b.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 md:hidden">
            {bookings.data.items.map((b) => <BookingCard key={b.id} b={b} perspective="admin" />)}
          </div>
          <Pagination page={page} pageSize={10} total={bookings.data.total} busy={bookings.isFetching} onChange={setPage} />
        </div>
      )}
    </div>
  );
}
