"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import BookingCard, { BookingCardSkeleton } from "@/components/booking/BookingCard";
import ReviewModal from "@/components/booking/ReviewModal";
import PageHeader from "@/components/layout/PageHeader";
import Button, { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import Modal from "@/components/ui/Modal";
import Segmented from "@/components/ui/Segmented";
import { cancelBooking, errorMessage, payBooking } from "@/lib/api";
import { money } from "@/lib/format";
import { keys, useMyBookings } from "@/lib/queries";
import type { Booking } from "@/lib/types";

type Tab = "upcoming" | "past";

const isUpcoming = (b: Booking) => (b.status === "pending" || b.status === "confirmed") && new Date(b.endTime) > new Date();

export default function MyBookingsPage() {
  const bookings = useMyBookings();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [cancelling, setCancelling] = useState<Booking | null>(null);
  const [reviewing, setReviewing] = useState<Booking | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const patch = (id: string, changes: Partial<Booking>) =>
    queryClient.setQueryData<Booking[]>(keys.myBookings, (old) => old?.map((b) => (b.id === id ? { ...b, ...changes } : b)));

  async function confirmCancel() {
    if (!cancelling) return;
    const target = cancelling;
    setCancelling(null);
    const previous = queryClient.getQueryData<Booking[]>(keys.myBookings);
    patch(target.id, { status: "cancelled" });
    try {
      await cancelBooking(target.id);
      toast.success("Booking cancelled");
    } catch (err) {
      queryClient.setQueryData(keys.myBookings, previous);
      toast.error(errorMessage(err));
    }
  }

  async function pay(b: Booking) {
    setBusy(b.id);
    try {
      await payBooking(b.id);
      patch(b.id, { isPaid: true });
      toast.success(`Paid ${money(b.totalAmount)} (test mode)`);
    } catch (err) {
      toast.error(errorMessage(err, err instanceof Error ? err.message : undefined));
    } finally {
      setBusy(null);
    }
  }

  const list = bookings.data ?? [];
  const shown = list.filter((b) => (tab === "upcoming" ? isUpcoming(b) : !isUpcoming(b)));
  const upcomingCount = list.filter(isUpcoming).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My bookings"
        subtitle="Track requests, pay for confirmed rides and review completed ones."
        actions={
          <Segmented
            label="Booking filter"
            value={tab}
            onChange={setTab}
            options={[
              { value: "upcoming", label: `Upcoming${upcomingCount ? ` (${upcomingCount})` : ""}` },
              { value: "past", label: "Past" },
            ]}
          />
        }
      />

      {bookings.isError ? (
        <ErrorState message={errorMessage(bookings.error)} onRetry={() => bookings.refetch()} />
      ) : bookings.isPending ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <BookingCardSkeleton key={i} />)}</div>
      ) : shown.length === 0 ? (
        <EmptyState
          icon="calendar"
          title={tab === "upcoming" ? "No upcoming rides" : "No past bookings yet"}
          body={tab === "upcoming" ? "Find a vehicle and send your first request." : "Completed and cancelled bookings show up here."}
          action={<ButtonLink href="/vehicles">Explore vehicles</ButtonLink>}
        />
      ) : (
        <div className="space-y-3">
          {shown.map((b) => {
            const canCancel = (b.status === "pending" || b.status === "confirmed") && new Date(b.startTime) > new Date() && !b.isPaid;
            const canPay = b.status === "confirmed" && !b.isPaid && new Date(b.endTime) > new Date();
            const canReview = !b.isReviewed && (b.status === "completed" || (b.status === "confirmed" && new Date(b.endTime) < new Date()));
            return (
              <BookingCard
                key={b.id}
                b={b}
                perspective="renter"
                actions={
                  <>
                    {canPay && <Button size="sm" onClick={() => pay(b)} loading={busy === b.id}>Pay (test)</Button>}
                    {canReview && <Button size="sm" variant="secondary" onClick={() => setReviewing(b)}>Leave a review</Button>}
                    {b.isReviewed && <span className="text-sm font-medium text-slate-500">Reviewed ✓</span>}
                    {canCancel && <Button size="sm" variant="danger" onClick={() => setCancelling(b)}>Cancel</Button>}
                  </>
                }
              />
            );
          })}
        </div>
      )}

      <Modal open={!!cancelling} onClose={() => setCancelling(null)} title="Cancel this booking?" description={cancelling?.vehicleName}>
        <p className="text-sm text-slate-600">The shop will be notified and the vehicle becomes free for others.</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setCancelling(null)}>Keep booking</Button>
          <Button variant="danger" onClick={confirmCancel}>Yes, cancel</Button>
        </div>
      </Modal>

      {reviewing && (
        <ReviewModal
          open
          bookingId={reviewing.id}
          vehicleName={reviewing.vehicleName}
          onClose={() => setReviewing(null)}
          onDone={() => {
            patch(reviewing.id, { isReviewed: true });
            setReviewing(null);
            toast.success("Thanks! Your review is live.");
          }}
        />
      )}
    </div>
  );
}
