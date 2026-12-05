"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { errorMessage } from "@/lib/auth";
import { Booking, createBooking } from "@/lib/bookings";
import { Vehicle } from "@/types";

interface Props {
  vehicle: Vehicle;
  onClose: () => void;
  onBooked: (booking: Booking) => void;
}

function toLocalInput(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function BookingModal({ vehicle, onClose, onBooked }: Props) {
  const now = new Date();
  now.setMinutes(0, 0, 0);
  const defaultStart = new Date(now.getTime() + 60 * 60 * 1000);
  const defaultEnd = new Date(defaultStart.getTime() + 24 * 60 * 60 * 1000);

  const [start, setStart] = useState(toLocalInput(defaultStart));
  const [end, setEnd] = useState(toLocalInput(defaultEnd));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const startDate = new Date(start);
  const endDate = new Date(end);
  const valid = !isNaN(startDate.getTime()) && !isNaN(endDate.getTime()) && endDate > startDate;
  const hours = valid ? Math.ceil((endDate.getTime() - startDate.getTime()) / 3600000) : 0;

  let estimate = 0;
  if (valid) {
    if (vehicle.pricePerHour != null && hours < 24) {
      estimate = Math.min(vehicle.pricePerHour * hours, vehicle.pricePerDay);
    } else {
      estimate = vehicle.pricePerDay * Math.ceil(hours / 24);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!valid) {
      setError("End time must be after start time.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const booking = await createBooking(vehicle.id, startDate.toISOString(), endDate.toISOString());
      onBooked(booking);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-1.5 h-11 w-full rounded-xl border border-slate-400 bg-white px-3.5 text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20";

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end justify-center bg-ink/50 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="booking-title" className="text-xl">Book {vehicle.name}</h2>
            <p className="mt-0.5 text-sm capitalize text-slate-600">
              {vehicle.category === "suv" ? "SUV" : vehicle.category}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-5 space-y-5">
          <div>
            <label htmlFor="start" className="text-sm font-medium text-ink">Pick-up</label>
            <input id="start" type="datetime-local" required min={toLocalInput(new Date())} value={start} onChange={(e) => setStart(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="end" className="text-sm font-medium text-ink">Return</label>
            <input id="end" type="datetime-local" required min={start} value={end} onChange={(e) => setEnd(e.target.value)} className={inputClass} />
          </div>

          <div className="rounded-xl border border-line bg-slate-50 p-4 text-sm">
            <div className="flex justify-between text-slate-700">
              <span>Duration</span>
              <span className="tabular-nums">{valid ? `${hours} hour${hours === 1 ? "" : "s"}` : "-"}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-line pt-2 text-base font-semibold text-ink">
              <span>Estimated total</span>
              <span className="tabular-nums">&#8377;{estimate}</span>
            </div>
            <p className="mt-2 text-xs text-slate-600">Final amount is confirmed by the server. The shop owner must accept your request.</p>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}
          {error && error.includes("KYC") && (
            <Link href="/kyc" className="block text-center text-sm font-semibold text-brand hover:underline">
              Verify your ID now
            </Link>
          )}

          <button
            type="submit"
            disabled={submitting || !valid}
            className="h-11 w-full rounded-xl bg-brand text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Sending request..." : "Request booking"}
          </button>
        </form>
      </div>
    </div>
  );
}