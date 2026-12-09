"use client";

import { useState } from "react";
import BookingCard, { BookingCardSkeleton } from "@/components/booking/BookingCard";
import PageHeader from "@/components/layout/PageHeader";
import OwnerBookingActions from "@/components/owner/OwnerBookingActions";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import Pagination from "@/components/ui/Pagination";
import { errorMessage } from "@/lib/api";
import { useOwnerBookings } from "@/lib/queries";
import type { BookingStatus } from "@/lib/types";

const TABS: { value: BookingStatus | "all"; label: string }[] = [
  { value: "pending", label: "Requests" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "all", label: "All" },
];
const PAGE_SIZE = 10;

export default function OwnerBookingsPage() {
  const [tab, setTab] = useState<BookingStatus | "all">("pending");
  const [page, setPage] = useState(1);
  const bookings = useOwnerBookings({ status: tab === "all" ? undefined : tab, page, pageSize: PAGE_SIZE });

  return (
    <div className="space-y-6">
      <PageHeader title="Bookings" subtitle="Accept new requests, then mark rides completed after the return." />
      <div role="tablist" aria-label="Booking status" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {TABS.map((t) => (
          <button
            key={t.value}
            role="tab"
            aria-selected={tab === t.value}
            onClick={() => {
              setTab(t.value);
              setPage(1);
            }}
            className={`h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors ${tab === t.value ? "border-brand bg-brand text-white" : "border-line bg-white text-slate-700 hover:border-slate-300"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {bookings.isError ? (
        <ErrorState message={errorMessage(bookings.error)} onRetry={() => bookings.refetch()} />
      ) : bookings.isPending ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <BookingCardSkeleton key={i} />)}</div>
      ) : bookings.data.items.length === 0 ? (
        <EmptyState icon="calendar" title="Nothing here yet" body="Bookings in this state will show up here." />
      ) : (
        <div className={`space-y-3 transition-opacity ${bookings.isPlaceholderData ? "opacity-60" : ""}`}>
          {bookings.data.items.map((b) => <BookingCard key={b.id} b={b} perspective="owner" actions={<OwnerBookingActions b={b} />} />)}
          <Pagination page={page} pageSize={PAGE_SIZE} total={bookings.data.total} busy={bookings.isFetching} onChange={setPage} />
        </div>
      )}
    </div>
  );
}
