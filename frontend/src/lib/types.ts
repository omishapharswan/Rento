export type VehicleCategory = "bicycle" | "scooter" | "bike" | "car" | "suv";
export type VehicleCondition = "excellent" | "good" | "fair" | "needs_service";
export type BookingStatus = "pending" | "confirmed" | "rejected" | "cancelled" | "completed";
export type ShopStatus = "pending" | "approved" | "suspended";
export type Role = "user" | "owner" | "admin";
export type Range = "today" | "7d" | "30d" | "90d";

export interface User {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: Role;
  role_chosen: boolean;
  is_active: boolean;
  created_at: string;
}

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
  imageUrl?: string | null;
  location?: string | null;
}

export interface VehicleListItem extends Vehicle {
  shopId: string;
  shopName: string;
  shopCity: string;
  shopRating: number;
  reviewCount: number;
}

export interface VehicleDetail extends VehicleListItem {
  shopAddress: string;
  shopPhone?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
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
  status: ShopStatus;
  phone?: string | null;
  ownerName?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  vehicles: Vehicle[];
}

export interface Booking {
  id: string;
  vehicleId: string;
  vehicleName: string;
  vehicleCategory?: VehicleCategory | null;
  vehicleImage?: string | null;
  shopId: string;
  shopName?: string | null;
  userId: string;
  renterName?: string | null;
  startTime: string;
  endTime: string;
  totalAmount: number;
  status: BookingStatus;
  cancellationReason?: string | null;
  createdAt: string;
  isPaid: boolean;
  isReviewed: boolean;
}

export interface Review {
  id: string;
  shopId: string;
  userName: string;
  rating: number;
  comment?: string | null;
  sentimentLabel?: string | null;
  createdAt: string;
}

export interface OwnerStats {
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  earningsTotal: number;
  earnings30d: number;
  vehicles: number;
  vehiclesAvailable: number;
  last14Days: { day: string; amount: number }[];
}

export interface KycStatus {
  status: "not_started" | "pending" | "verified" | "failed";
  sandboxHint?: string | null;
}

export interface DemandPoint {
  day: string;
  category: VehicleCategory;
  expectedBookings: number;
  level: "low" | "normal" | "high";
  method: "gradient_boosting" | "rules";
}

export interface RecommendedVehicle extends Vehicle {
  shopId: string;
  shopName: string;
  shopCity: string;
  score: number;
}

export interface SmartFilters {
  category: VehicleCategory | null;
  maxPrice: number | null;
  city: string | null;
  days: number | null;
  hours: number | null;
  source: "llm" | "rules";
}

export interface KpiWindow {
  bookings: number;
  success: number;
  cancelled: number;
  revenue: number;
  signups: number;
  new_shops: number;
}

export interface SeriesPoint {
  t: string;
  bookings: number;
  success: number;
  cancelled: number;
  revenue: number;
  signups: number;
  new_shops: number;
}

export interface Dashboard {
  range: Range;
  bucket: "hour" | "day";
  current: KpiWindow;
  previous: KpiWindow;
  totals: {
    shops: number;
    shops_approved: number;
    shops_pending: number;
    shops_suspended: number;
    users: number;
    renters: number;
    owners: number;
    vehicles: number;
  };
  series: SeriesPoint[];
  status_split: { status: BookingStatus; count: number }[];
  top_shops: { name: string; bookings: number; revenue: number }[];
  vehicle_types: { category: VehicleCategory; bookings: number }[];
  funnel: { signups: number; role_chosen: number; requested: number; confirmed: number; completed: number };
}

export interface AdminShopRow {
  id: string;
  name: string;
  city: string;
  ownerName?: string | null;
  ownerEmail: string;
  status: ShopStatus;
  vehicleCount: number;
  bookingCount: number;
  rating: number;
  gstNumber?: string | null;
  licenceNumber?: string | null;
  createdAt: string;
}

export interface ActivityItem {
  kind: "signup" | "shop" | "booking" | "status" | "review";
  title: string;
  detail: string;
  at: string;
}

export interface Insights {
  summary: string;
  source: "llm" | "rules";
}
