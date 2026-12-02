import { api } from "@/lib/api";
import { Booking } from "@/lib/bookings";
import { Shop, Vehicle, VehicleCategory, VehicleCondition } from "@/types";

export interface ShopInput {
  name: string;
  description?: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  phone?: string;
}

export interface VehicleInput {
  name: string;
  brand?: string;
  category: VehicleCategory;
  pricePerDay: number;
  pricePerHour?: number;
  condition: VehicleCondition;
}

export interface VehicleChanges {
  pricePerDay?: number;
  pricePerHour?: number | null;
  condition?: VehicleCondition;
  isAvailable?: boolean;
}

export async function getMyShops(): Promise<Shop[]> {
  const res = await api.get<Shop[]>("/owner/shops");
  return res.data;
}

export async function createShop(input: ShopInput): Promise<Shop> {
  const res = await api.post<Shop>("/shops", input);
  return res.data;
}

export async function addVehicle(shopId: string, input: VehicleInput): Promise<Vehicle> {
  const res = await api.post<Vehicle>(`/shops/${shopId}/vehicles`, input);
  return res.data;
}

export async function updateVehicle(vehicleId: string, changes: VehicleChanges): Promise<Vehicle> {
  const res = await api.patch<Vehicle>(`/vehicles/${vehicleId}`, changes);
  return res.data;
}

export async function deleteVehicle(vehicleId: string): Promise<void> {
  await api.delete(`/vehicles/${vehicleId}`);
}

export async function getShopBookings(shopId: string): Promise<Booking[]> {
  const res = await api.get<Booking[]>(`/bookings/shop/${shopId}`);
  return res.data;
}

export async function decideBooking(bookingId: string, action: "accept" | "reject"): Promise<Booking> {
  const res = await api.post<Booking>(`/bookings/${bookingId}/decision`, { action });
  return res.data;
}
