"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { toast } from "sonner";
import KycStep from "@/components/booking/KycStep";
import Button from "@/components/ui/Button";
import { FormError, Input } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Feedback";
import { createBooking, errorMessage } from "@/lib/api";
import { estimateTotal, money } from "@/lib/format";
import { keys, useKyc } from "@/lib/queries";
import type { Booking, VehicleDetail } from "@/lib/types";

function toLocalInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function defaults(days?: number, hours?: number) {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  start.setHours(10, 0, 0, 0);
  const end = new Date(start);
  if (hours && !days) end.setHours(end.getHours() + hours);
  else end.setDate(end.getDate() + (days || 1));
  return { start: toLocalInput(start), end: toLocalInput(end) };
}

export default function BookingPanel({ vehicle, days, hours, onDone }: { vehicle: VehicleDetail; days?: number; hours?: number; onDone?: () => void }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const kyc = useKyc();
  const initial = useMemo(() => defaults(days, hours), [days, hours]);
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.end);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const s = new Date(start);
  const e = new Date(end);
  const dateError =
    !start || !end ? "Choose pickup and return times"
      : s.getTime() < Date.now() - 60_000 ? "Pickup must be in the future"
        : e <= s ? "Return must be after pickup"
          : e.getTime() - s.getTime() > 30 * 86_400_000 ? "Bookings can be at most 30 days"
            : "";
  const price = dateError ? null : estimateTotal(s, e, vehicle.pricePerDay, vehicle.pricePerHour);
  const verified = kyc.data?.status === "verified";

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (dateError || !verified) return;
    setBusy(true);
    setError("");
    try {
      const booking = await createBooking(vehicle.id, s.toISOString(), e.toISOString());
      queryClient.setQueryData<Booking[]>(keys.myBookings, (old) => (old ? [booking, ...old] : old));
      queryClient.invalidateQueries({ queryKey: keys.myBookings });
      toast.success("Request sent! The shop will confirm shortly.");
      onDone?.();
      router.push("/bookings");
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
        <Input label="Pickup" type="datetime-local" value={start} min={toLocalInput(new Date())} onChange={(ev) => setStart(ev.target.value)} />
        <Input label="Return" type="datetime-local" value={end} min={start} onChange={(ev) => setEnd(ev.target.value)} />
      </div>
      {dateError && <p className="text-sm font-medium text-rose-600" role="alert">{dateError}</p>}

      <div className="rounded-2xl bg-sand p-4">
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>{price?.label || "Price"}</span>
          <span>{price ? money(price.total) : "—"}</span>
        </div>
        <div className="mt-1 flex items-center justify-between text-sm text-slate-600">
          <span>Service fee</span>
          <span className="font-medium text-emerald-700">Free</span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
          <span className="font-semibold text-ink">Total</span>
          <span className="text-xl font-bold text-ink">{price ? money(price.total) : "—"}</span>
        </div>
        <p className="mt-2 text-xs text-slate-500">Pay after the shop confirms. Payments run in test mode.</p>
      </div>

      {kyc.isPending ? <Skeleton className="h-24" /> : kyc.data && !verified ? <KycStep status={kyc.data.status} compact /> : null}

      <FormError message={error} />
      <Button type="submit" size="lg" className="w-full" loading={busy} disabled={!!dateError || !verified || !vehicle.isAvailable}>
        {!vehicle.isAvailable ? "Currently unavailable" : busy ? "Sending request…" : "Request booking"}
      </Button>
    </form>
  );
}
