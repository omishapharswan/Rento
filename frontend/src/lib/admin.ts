import { api } from "@/lib/api";

export interface SuspiciousBooking {
  bookingId: string;
  userId: string;
  vehicleName: string;
  totalAmount: number;
  createdAt: string;
  userBookings24h: number;
  riskScore: number;
  isSuspicious: boolean;
  method: "isolation_forest" | "rules";
}

export async function getSuspiciousBookings(onlyFlagged = true, limit = 200): Promise<SuspiciousBooking[]> {
  const res = await api.get<SuspiciousBooking[]>("/admin/suspicious-bookings", {
    params: { only_flagged: onlyFlagged, limit },
  });
  return res.data;
}
