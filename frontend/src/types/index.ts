export type VehicleCategory = "bicycle" | "scooter" | "bike" | "car" | "suv";
export type VehicleCondition = "excellent" | "good" | "fair" | "needs_service";

export interface Vehicle {
  id: string;
  name: string;
  brand?: string | null;
  model?: string | null;
  category: VehicleCategory;
  pricePerDay: number;
  pricePerHour?: number | null;
  condition: VehicleCondition;
  isAvailable: boolean;
}

export interface Shop {
  id: string;
  name: string;
  address: string;
  city: string;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  latitude?: number | null;
  longitude?: number | null;
  vehicles: Vehicle[];
}
