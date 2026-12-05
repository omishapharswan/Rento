import { api } from "@/lib/api";

export interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpaySuccess) => void;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color: string };
  modal?: { ondismiss?: () => void };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

export interface Order {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  mock?: boolean;
  bookingId: string;
}

export async function createOrder(bookingId: string): Promise<Order> {
  const res = await api.post<Order>("/payments/order", { bookingId });
  return res.data;
}

export async function verifyPayment(r: RazorpaySuccess): Promise<void> {
  await api.post("/payments/verify", {
    razorpayOrderId: r.razorpay_order_id,
    razorpayPaymentId: r.razorpay_payment_id,
    razorpaySignature: r.razorpay_signature,
  });
}

export async function getPaidBookingIds(): Promise<string[]> {
  try {
    const res = await api.get<string[]>("/payments/paid");
    return res.data;
  } catch {
    return [];
  }
}

export function loadCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}
