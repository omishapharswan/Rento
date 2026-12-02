export type VehicleCategory = "bicycle" | "scooter" | "bike" | "car" | "suv";
export type VehicleCondition = "excellent" | "good" | "fair" | "needs_service";

export interface Vehicle {
  id: string;
  name: string;
  category: VehicleCategory;
  pricePerDay: number;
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
  vehicles: Vehicle[];
}
