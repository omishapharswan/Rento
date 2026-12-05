"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { errorMessage } from "@/lib/auth";
import { Booking } from "@/lib/bookings";
import { createOrder, loadCheckoutScript, verifyPayment } from "@/lib/payments";

interface Props {
  booking: Booking;
  onPaid: () => void;
  onError: (message: string) => void;
}

export default function PayButton({ booking, onPaid, onError }: Props) {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    onError("");
    setBusy(true);
    try {
      const order = await createOrder(booking.id);
      if (order.mock) {
        await verifyPayment({
          razorpay_order_id: order.orderId,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: "mock_signature",
        });
        onPaid();
        setBusy(false);
        return;
      }
      const loaded = await loadCheckoutScript();
      if (!loaded || !window.Razorpay) {
        onError("Could not load the payment window. Check your connection and try again.");
        setBusy(false);
        return;
      }
      // order is created before the checkout script loads
      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Rento",
        description: booking.vehicleName,
        order_id: order.orderId,
        prefill: { name: user?.full_name, email: user?.email, contact: user?.phone ?? undefined },
        theme: { color: "#1f4d45" },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (response) => {
          try {
            await verifyPayment(response);
            onPaid();
          } catch (err) {
            onError(errorMessage(err));
          } finally {
            setBusy(false);
          }
        },
      });
      checkout.open();
    } catch (err) {
      onError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <button
      onClick={onClick}
      disabled={busy}
      className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
    >
      {busy ? "Processing..." : "Pay now (test)"}
    </button>
  );
}
