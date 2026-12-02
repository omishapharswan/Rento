import { Shop } from "@/types";

export const mockShops: Shop[] = [
  {
    id: "s1",
    name: "Coastal Wheels",
    address: "12 Beach Road",
    city: "Goa",
    distanceKm: 0.8,
    rating: 4.7,
    reviewCount: 212,
    isVerified: true,
    vehicles: [
      { id: "v1", name: "Honda Activa 6G", category: "scooter", pricePerDay: 400, condition: "excellent", isAvailable: true },
      { id: "v2", name: "Royal Enfield Classic 350", category: "bike", pricePerDay: 900, condition: "good", isAvailable: true },
      { id: "v3", name: "Maruti Swift", category: "car", pricePerDay: 1800, condition: "good", isAvailable: false },
    ],
  },
  {
    id: "s2",
    name: "Roadster Rentals",
    address: "45 Market Street",
    city: "Goa",
    distanceKm: 1.9,
    rating: 4.3,
    reviewCount: 98,
    isVerified: true,
    vehicles: [
      { id: "v4", name: "TVS Jupiter", category: "scooter", pricePerDay: 350, condition: "good", isAvailable: true },
      { id: "v5", name: "Mahindra Thar", category: "suv", pricePerDay: 3200, condition: "excellent", isAvailable: true },
    ],
  },
  {
    id: "s3",
    name: "PedalPoint Cycles",
    address: "7 Lake View Lane",
    city: "Goa",
    distanceKm: 2.6,
    rating: 4.1,
    reviewCount: 41,
    isVerified: false,
    vehicles: [
      { id: "v6", name: "Hero Sprint Mountain Bike", category: "bicycle", pricePerDay: 150, condition: "fair", isAvailable: true },
      { id: "v7", name: "Bajaj Pulsar 150", category: "bike", pricePerDay: 700, condition: "needs_service", isAvailable: true },
    ],
  },
];
