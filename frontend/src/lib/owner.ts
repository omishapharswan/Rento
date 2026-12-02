import { api } from "@/lib/api";
import { Booking } from "@/lib/bookings";
import { Shop } from "@/types";

export async function getMyShops(): Promise<Shop[]> {
  const res = await api.get<Shop[]>("/owner/shops");
  return res.data;
}

export async function getShopBookings(shopId: string): Promise<Booking[]> {
  const res = await api.get<Booking[]>(`/bookings/shop/${shopId}`);
  return res.data;
}

export async function decideBooking(bookingId: string, action: "accept" | "reject"): Promise<Booking> {
  const res = await api.post<Booking>(`/bookings/${bookingId}/decision`, { action });
  return res.data;
}
