import { api } from "@/lib/api";
import { VehicleCategory, VehicleCondition } from "@/types";

export interface RecommendedVehicle {
  id: string;
  name: string;
  brand?: string | null;
  model?: string | null;
  category: VehicleCategory;
  pricePerDay: number;
  pricePerHour?: number | null;
  condition: VehicleCondition;
  isAvailable: boolean;
  shopId: string;
  shopName: string;
  shopCity: string;
  score: number;
  method: "hybrid" | "popularity";
}

export async function getRecommendations(personalised: boolean, limit = 6): Promise<RecommendedVehicle[]> {
  try {
    const res = await api.get<RecommendedVehicle[]>(
      personalised ? "/recommendations/for-me" : "/recommendations/popular",
      { params: { limit } }
    );
    return res.data;
  } catch {
    return [];
  }
}

export async function getSimilarVehicles(vehicleId: string, limit = 4): Promise<RecommendedVehicle[]> {
  try {
    const res = await api.get<RecommendedVehicle[]>(`/recommendations/similar/${vehicleId}`, { params: { limit } });
    return res.data;
  } catch {
    return [];
  }
}
