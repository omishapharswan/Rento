import axios from "axios";
import { Shop } from "@/types";
import { mockShops } from "@/lib/mockData";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000",
  timeout: 5000,
});

export interface ShopQuery {
  lat?: number;
  lng?: number;
  radiusKm?: number;
  q?: string;
  category?: string;
}

// Falls back to mock data when the backend is unreachable.
export async function getShops(query: ShopQuery = {}): Promise<Shop[]> {
  try {
    const res = await api.get<Shop[]>("/shops", {
      params: {
        lat: query.lat,
        lng: query.lng,
        radius_km: query.radiusKm,
        q: query.q,
        category: query.category,
      },
    });
    return res.data;
  } catch {
    return mockShops;
  }
}

export async function getShop(id: string): Promise<Shop | null> {
  try {
    const res = await api.get<Shop>(`/shops/${id}`);
    return res.data;
  } catch {
    return mockShops.find((s) => s.id === id) ?? null;
  }
}
