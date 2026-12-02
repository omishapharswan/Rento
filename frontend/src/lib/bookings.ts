import { api } from "@/lib/api";

export type BookingStatus = "pending" | "confirmed" | "rejected" | "cancelled" | "completed";

export interface Booking {
  id: string;
  vehicleId: string;
  vehicleName: string;
  shopId: string;
  userId: string;
  startTime: string;
  endTime: string;
  totalAmount: number;
  status: BookingStatus;
  cancellationReason?: string | null;
  createdAt: string;
}

export async function getMyBookings(): Promise<Booking[]> {
  const res = await api.get<Booking[]>("/bookings/me");
  return res.data;
}

export async function cancelBooking(id: string, reason?: string): Promise<Booking> {
  const res = await api.post<Booking>(`/bookings/${id}/cancel`, null, { params: { reason } });
  return res.data;
}

export async function createBooking(vehicleId: string, startTime: string, endTime: string): Promise<Booking> {
  const res = await api.post<Booking>("/bookings", { vehicleId, startTime, endTime });
  return res.data;
}
