"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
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
    "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/50 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Book {vehicle.name}</h2>
            <p className="text-sm capitalize text-slate-500">{vehicle.category === "suv" ? "SUV" : vehicle.category}</p>
          </div>
          <button onClick={onClose} className="text-2xl leading-none text-slate-400 hover:text-slate-700" aria-label="Close">
            &times;
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="start" className="text-sm font-medium text-slate-700">Pick-up</label>
            <input id="start" type="datetime-local" required min={toLocalInput(new Date())} value={start} onChange={(e) => setStart(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="end" className="text-sm font-medium text-slate-700">Return</label>
            <input id="end" type="datetime-local" required min={start} value={end} onChange={(e) => setEnd(e.target.value)} className={inputClass} />
          </div>

          <div className="rounded-xl bg-slate-50 p-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Duration</span>
              <span>{valid ? `${hours} hour${hours === 1 ? "" : "s"}` : "-"}</span>
            </div>
            <div className="mt-1 flex justify-between text-base font-bold text-slate-900">
              <span>Estimated total</span>
              <span>&#8377;{estimate}</span>
            </div>
            <p className="mt-2 text-xs text-slate-400">Final amount is confirmed by the server. The shop owner must accept your request.</p>
          </div>

          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
          {error && error.includes("KYC") && (<Link href="/kyc" className="block text-center text-sm font-semibold text-indigo-600 hover:underline">Verify your ID now</Link>)}

          <button
            type="submit"
            disabled={submitting || !valid}
            className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? "Sending request..." : "Request booking"}
          </button>
        </form>
      </div>
    </div>
  );
}


