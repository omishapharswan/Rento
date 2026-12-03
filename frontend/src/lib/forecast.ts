import { api } from "@/lib/api";
import { VehicleCategory } from "@/types";

export type DemandLevel = "low" | "normal" | "high";

export interface DemandPoint {
  day: string;
  category: VehicleCategory;
  expectedBookings: number;
  level: DemandLevel;
  method: "gradient_boosting" | "rules";
}

export async function getShopForecast(shopId: string, days = 14): Promise<DemandPoint[]> {
  try {
    const res = await api.get<DemandPoint[]>(`/forecast/shop/${shopId}`, { params: { days } });
    return res.data;
  } catch {
    return [];
  }
}
