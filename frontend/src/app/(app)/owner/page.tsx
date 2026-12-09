"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import BookingCard, { BookingCardSkeleton } from "@/components/booking/BookingCard";
import PageHeader from "@/components/layout/PageHeader";
import DemandForecast from "@/components/owner/DemandForecast";
import OwnerBookingActions from "@/components/owner/OwnerBookingActions";
import StatCard from "@/components/owner/StatCard";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import Icon from "@/components/ui/Icon";
import { errorMessage } from "@/lib/api";
import { money } from "@/lib/format";
import { useMyShop, useOwnerBookings, useOwnerStats } from "@/lib/queries";

const EarningsChart = dynamic(() => import("@/components/owner/EarningsChart"), { ssr: false, loading: () => <Skeleton className="h-56" /> });

export default function OwnerOverviewPage() {
  const shop = useMyShop();
  const stats = useOwnerStats();
  const pending = useOwnerBookings({ status: "pending", page: 1, pageSize: 5 });
  const s = stats.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title={shop.data?.name ?? "Your shop"}
        subtitle={shop.data ? `${shop.data.address}, ${shop.data.city}` : undefined}
        actions={
          <ButtonLink href="/owner/vehicles?new=1">
            <Icon name="plus" className="h-4 w-4" />
            Add vehicle
          </ButtonLink>
        }
      />

      {stats.isError ? (
        <ErrorState message={errorMessage(stats.error)} onRetry={() => stats.refetch()} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {!s ? (
            [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32 rounded-3xl" />)
          ) : (
            <>
              <StatCard label="Total earnings" value={s.earningsTotal} format={(n) => money(n)} icon="wallet" hint="Confirmed and completed" />
              <StatCard label="Last 30 days" value={s.earnings30d} format={(n) => money(n)} icon="trendUp" tone="sky" />
              <StatCard label="New requests" value={s.pending} icon="bell" tone="amber" hint={s.pending ? "Waiting for you" : "All caught up"} />
              <StatCard label="Vehicles live" value={s.vehiclesAvailable} icon="car" tone="copper" hint={`${s.vehicles} in your fleet`} />
            </>
          )}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg">Earnings, last 14 days</h2>
            {s && <p className="text-sm text-slate-500">{s.completed} completed rides</p>}
          </div>
          <div className="mt-4">{s ? <EarningsChart data={s.last14Days} /> : <Skeleton className="h-56" />}</div>
        </section>
        {shop.data && <DemandForecast shopId={shop.data.id} />}
      </div>

      <section aria-labelledby="incoming">
        <div className="flex items-baseline justify-between">
          <h2 id="incoming" className="text-lg">Incoming requests</h2>
          <Link href="/owner/bookings" className="inline-flex h-11 items-center text-sm font-semibold text-brand hover:underline">All bookings</Link>
        </div>
        <div className="mt-3 space-y-3">
          {pending.isError ? (
            <ErrorState message={errorMessage(pending.error)} onRetry={() => pending.refetch()} />
          ) : pending.isPending ? (
            [0, 1].map((i) => <BookingCardSkeleton key={i} />)
          ) : pending.data.items.length === 0 ? (
            <EmptyState icon="bell" title="No new requests" body="New booking requests from renters will appear here." />
          ) : (
            pending.data.items.map((b) => <BookingCard key={b.id} b={b} perspective="owner" actions={<OwnerBookingActions b={b} />} />)
          )}
        </div>
      </section>
    </div>
  );
}
